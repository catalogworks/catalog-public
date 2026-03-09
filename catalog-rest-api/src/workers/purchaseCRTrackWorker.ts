// Constants
import { PURCHASE_CR_TRACK_QUEUE_NAME } from "../config/queue";

// Types
import { type Job, Worker } from "bullmq";
import {
  NO_EXISTING_CR_CONTRACT_YET,
  ARTIST_PURCHASE_IS_ACTIVE,
  INSUFFICIENT_PURCHASE_PRICE,
  UNSUPPORTED_CHAIN,
} from "../constants/jobErrors";
import type { PurchaseTrackJobData } from "../types/validation/onPurchaseTrack";
import type { SupportedChainId } from "../types/chains";
import type { Address } from "viem";

// Utils
import { redisConnectionUpload } from "../config/redis";
import { createScopedClog } from "../utils/logging";
import { initJobEvents } from "../utils/jobs/jobEvents";
import { CustomError } from "../utils/jobs/jobErrors";
import { getTrackWithSignatures } from "../queries/getTrackDataForId";
import { lazyPurchaseTokenWithValue } from "../utils/engine/lzPurchaseWithValue";
import { getCRContractForUser } from "../queries/getCRContractForUser";
import { purchaseTokenWithValue } from "../utils/engine/purchaseTokenWithValue";
import { updateTrackTokenId } from "../mutations/updateTrackTokenId";
import {
  acquireAlbumLockForJobId,
  releaseAlbumLock,
} from "../utils/concurrency/acquireLock";
import { setupCRTrack } from "../utils/engine/setupCRTrack";
import { notifyDiscord } from "../utils/discord";
import { baseSepolia } from "viem/chains";
import { checkBalances } from "../utils/balance/fetchBalance";
import {
  updateLogPurchaseSlippageStatus,
  updateLogPurchaseStatus,
} from "../utils/pg/logPurchase";
import { checkForPaypalInternationalFeeSlippage } from "../utils/paypal/paypalPurchase";

export const purchaseLogger = createScopedClog("[purchase-cr-track]");

/**
 * handles custom error-codes that arise while attempting to purchase
 * */
const handlePurchaseError = async (
  job: Job<PurchaseTrackJobData>,
  error: CustomError,
  trackId: string,
  isDev: boolean,
  chainId?: SupportedChainId,
) => {
  // TODO - handle each error code, preventing the retrying transactions if applicable.
  purchaseLogger("red", "observe", "error", `error code: ${error.code}`);
  if (error.code === INSUFFICIENT_PURCHASE_PRICE) {
    job.discard();
  }
  notifyDiscord("/purchaseCRTrack", error, {
    notifyEng: !isDev,
    trackId,
    chainId,
  });
};

const alertTrackPurchase = (
  trackId: string,
  recipient: Address,
  purchasePrice: number,
  chainId: SupportedChainId,
) => {
  notifyDiscord(
    "/purchaseCRTrack",
    undefined,
    {
      notifyEng: false,
      trackId,
      chainId,
      purchasePrice,
      recipientId: recipient,
    },
    "Purchased Track",
  );
};

/**
 * job processor for purchaseCRTrack worker
 * */
const purchaseCRTrackProcessor = async (job: Job<PurchaseTrackJobData>) => {
  let releaseId: string | undefined;
  let isDev = false;
  let chainId: SupportedChainId | undefined = undefined;

  // get the artist, price, and trackSignature for a trackId
  const { trackId, userId, purchasePrice, paypalOrderId } = job.data;

  try {
    const recipient = userId as `0x${string}`;
    const referrerId = job.data.referrerId as Address | null;

    const trackAndSignatures = await getTrackWithSignatures(trackId);

    if (!trackAndSignatures) {
      throw new Error("track does not exist - needs custom error");
    }

    const { chain_id } = trackAndSignatures;
    if (!chain_id) {
      throw new CustomError(UNSUPPORTED_CHAIN, "Mainnet tracks not supported");
    }

    checkBalances("/purchaseCRTrack", chain_id);

    isDev = chain_id === baseSepolia.id;
    chainId = chain_id;

    let finalPurchasePrice: number = purchasePrice;

    if (purchasePrice < trackAndSignatures.price) {
      const slippageResult = checkForPaypalInternationalFeeSlippage(
        trackAndSignatures.price,
        purchasePrice,
      );

      if (slippageResult.isWithinThreshold && paypalOrderId) {
        purchaseLogger(
          "yellow",
          "suprised",
          "info",
          `slippage detected: purchase price is within threshold: ${purchasePrice} USDC (list price: ${trackAndSignatures.price} USDC)`,
        );

        // update audit log
        await updateLogPurchaseSlippageStatus(paypalOrderId, true);

        // set the final purchase price to the list price
        finalPurchasePrice = trackAndSignatures.price;
      } else {
        throw new CustomError(
          INSUFFICIENT_PURCHASE_PRICE,
          `insufficient purchase price: buyer (${userId}) attempted purchase for ${purchasePrice} USDC (list price: ${trackAndSignatures.price} USDC)`,
        );
      }
    }

    // get cr contract (if it exists)
    const { artist, nft_id } = trackAndSignatures;

    if (!nft_id) {
      // this purchase will trigger a token setup, which requires synchronization
      releaseId = trackAndSignatures.release[0].id;

      const lockAcquired = await acquireAlbumLockForJobId(
        releaseId,
        job.id || userId,
      );

      if (!lockAcquired) {
        // we failed to acquire lock, so there is another album setup coming in for this release at this time
        // failed jobs are automatically retried with a delay of 20s (w/ exponential backoff)
        // NOTE - moveToDelayed causes a "missing lock" error, so we rely on automatic retries here
        throw new CustomError(
          ARTIST_PURCHASE_IS_ACTIVE,
          "album setup is active, delaying",
        );
      }
    }

    const { contract_address: existingContractAddress } =
      await getCRContractForUser(artist.id, chain_id);

    purchaseLogger(
      "green",
      "observe",
      "info",
      `fetched existing contract_address for artist: ${artist.id} contract_address: ${existingContractAddress} chain_id: ${chain_id}`,
    );

    job.updateProgress(20);

    if (!existingContractAddress) {
      throw new CustomError(
        NO_EXISTING_CR_CONTRACT_YET,
        "no existing crc for artist yet",
      );
    }

    // prior to purchasing, we must ensure the track is proprely setup (splits relayed / edits applied)
    await setupCRTrack({
      artistId: trackAndSignatures.artist.id,
      jobId: job.id || job.data.userId,
      trackAndSignatures,
      useLockIfNeeded: false, // already have a lock
    });

    // determine if we need to "lazy" purchase or regular purchase
    const tokenId = trackAndSignatures.nft_id;

    purchaseLogger(
      "green",
      "observe",
      "info",
      `fetched existing token_id: ${tokenId} for trackId: ${trackId}`,
    );

    let transactionHash: string | null = null;
    if (!tokenId) {
      const { tokenId, transactionHash: txHash } =
        await lazyPurchaseTokenWithValue(
          existingContractAddress,
          chain_id,
          recipient,
          finalPurchasePrice,
          trackAndSignatures,
        );

      transactionHash = txHash;

      // store the tokenId in tracks table
      await updateTrackTokenId(
        trackId,
        tokenId.toString(),
        existingContractAddress.toLowerCase(),
      );
    } else {
      // no token to setup -- just purchase with value
      transactionHash = await purchaseTokenWithValue(
        existingContractAddress,
        chain_id,
        Number.parseInt(tokenId),
        recipient,
        finalPurchasePrice,
        referrerId,
      );
    }

    if (paypalOrderId && transactionHash) {
      updateLogPurchaseStatus(paypalOrderId, "confirmed", {
        transactionHash,
        error: null,
      });
    }

    alertTrackPurchase(
      trackId,
      recipient as Address,
      finalPurchasePrice,
      chainId,
    );
  } catch (e) {
    if (e instanceof CustomError) {
      handlePurchaseError(job, e, trackId, isDev, chainId);
      if (paypalOrderId) {
        updateLogPurchaseStatus(paypalOrderId, "error", {
          transactionHash: null,
          error: (e as CustomError).code,
        });
      }
    }
    throw e;
  } finally {
    if (releaseId) {
      await releaseAlbumLock(releaseId);
    }
  }
  job.updateProgress(100);
};

export const purchaseCRTrackWorker = new Worker(
  PURCHASE_CR_TRACK_QUEUE_NAME,
  purchaseCRTrackProcessor,
  {
    connection: redisConnectionUpload,
    concurrency: 10,
  },
);

export const purchaseCRTrackWorkerEvents = initJobEvents(
  purchaseCRTrackWorker,
  "purchase-cr-track",
);
