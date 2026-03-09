// Constants
import { PURCHASE_CR_ALBUM_QUEUE_NAME } from "../config/queue";

// Types
import { type Job, Worker } from "bullmq";
import type { PurchaseAlbumJobData } from "../types/validation/onPurchaseAlbum";
import {
  NO_EXISTING_CR_CONTRACT_YET,
  ARTIST_PURCHASE_IS_ACTIVE,
  INSUFFICIENT_PURCHASE_PRICE,
} from "../constants/jobErrors";
import type { SupportedChainId } from "../types/chains";
import type { Address } from "viem";

// Utils
import { redisConnectionUpload } from "../config/redis";
import { createScopedClog } from "../utils/logging";
import { initJobEvents } from "../utils/jobs/jobEvents";
import { CustomError } from "../utils/jobs/jobErrors";
import { getCRContractForUser } from "../queries/getCRContractForUser";
import { getReleaseInfo } from "../queries/getReleaseInfo";
import { purchaseAlbumWithValue } from "../utils/engine/purchaseAlbumWithValue";
import {
  acquireAlbumLockForJobId,
  releaseAlbumLock,
} from "../utils/concurrency/acquireLock";
import { handlePrePurchaseTokensAndAlbumSetup } from "../utils/engine/handlePrePurchaseTokensAndAlbumSetup";
import { getTracksToSetupOrEdit } from "../utils/engine/getTracksToSetupAndEdit";
import { notifyDiscord } from "../utils/discord";
import { baseSepolia } from "viem/chains";
import { checkBalances } from "../utils/balance/fetchBalance";
import {
  updateLogPurchaseSlippageStatus,
  updateLogPurchaseStatus,
} from "../utils/pg/logPurchase";
import { checkForPaypalInternationalFeeSlippage } from "../utils/paypal/paypalPurchase";

export const purchaseAlbumLogger = createScopedClog("[purchase-cr-album]");

/**
 * handles custom error-codes that arise while attempting to purchase
 * */
const handlePurchaseError = (
  job: Job<PurchaseAlbumJobData>,
  error: CustomError,
  releaseId: string,
  isDev: boolean,
  chainId?: SupportedChainId,
) => {
  // TODO - handle each error code, preventing the retrying transactions if applicable.
  purchaseAlbumLogger("red", "observe", "error", `error code: ${error.code}`);
  notifyDiscord("/purchaseCRAlbum", error, {
    releaseId,
    notifyEng: !isDev,
    chainId,
  });
  if (error.code === INSUFFICIENT_PURCHASE_PRICE) {
    job.discard();
  }
};

const alertAlbumPurchase = (
  releaseId: string,
  recipient: Address,
  purchasePrice: number,
  chainId: SupportedChainId,
) => {
  notifyDiscord(
    "/purchaseCRAlbum",
    undefined,
    {
      notifyEng: false,
      releaseId,
      chainId,
      purchasePrice,
      recipientId: recipient,
    },
    "Purchased Album",
  );
};

/**
 * job processor for purchaseCRAlbum worker
 * */
const purchaseCRAlbumProcessor = async (job: Job<PurchaseAlbumJobData>) => {
  const { releaseId, userId, purchasePrice, paypalOrderId } = job.data;
  let isDev = false;
  let chainId: SupportedChainId | undefined = undefined;
  try {
    const recipient = userId as Address;
    const referrerId = job.data.referrerId as Address | undefined;
    const releaseInfo = await getReleaseInfo(releaseId, undefined, true);
    if (!releaseInfo) {
      throw new Error("release did not exist");
    }

    if (!releaseInfo.album_id) {
      // if there is no albumId, then we might trigger token setups, which requires synchronization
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

    let { creator_id, chain_id, album_id } = releaseInfo;
    isDev = chain_id === baseSepolia.id;
    chainId = chain_id;

    checkBalances("/purchaseCRAlbum", chain_id);

    let finalPurchasePrice: number = purchasePrice;
    if (purchasePrice < releaseInfo.price) {
      const slippageResult = checkForPaypalInternationalFeeSlippage(
        releaseInfo.price,
        purchasePrice,
      );

      if (slippageResult.isWithinThreshold && paypalOrderId) {
        // run the transaction
        purchaseAlbumLogger(
          "yellow",
          "suprised",
          "info",
          `slippage detected: purchase price is within threshold: ${purchasePrice} USDC (list price: ${releaseInfo.price} USDC)`,
        );

        // update audit log
        await updateLogPurchaseSlippageStatus(paypalOrderId, true);

        // set the final purchase price to the list price
        finalPurchasePrice = releaseInfo.price;
      } else {
        throw new CustomError(
          INSUFFICIENT_PURCHASE_PRICE,
          `insufficient purchase price: buyer (${userId}) attempted purchase for ${purchasePrice} USDC (list price: ${releaseInfo.price} USDC)`,
        );
      }
    }

    // get cr contract (if it exists)
    const { contract_address: existingContractAddress } =
      await getCRContractForUser(releaseInfo.creator_id, chain_id);

    purchaseAlbumLogger(
      "green",
      "observe",
      "info",
      `fetched existing contract_address for artist: ${releaseInfo.creator_id} contract_address: ${existingContractAddress}`,
    );

    job.updateProgress(20);

    if (!existingContractAddress) {
      throw new CustomError(
        NO_EXISTING_CR_CONTRACT_YET,
        "no existing crc for artist yet",
      );
    }

    if (releaseInfo.is_hidden_by_artist) {
      return;
    }

    purchaseAlbumLogger(
      "green",
      "observe",
      "info",
      `fetched existing album_id: ${releaseInfo.album_id} for releaseId: ${releaseId}`,
    );

    const { trackIdsToSetup, trackIdsToEdit } =
      getTracksToSetupOrEdit(releaseInfo);

    const albumId = await handlePrePurchaseTokensAndAlbumSetup(
      album_id,
      chain_id,
      trackIdsToSetup,
      trackIdsToEdit,
      creator_id,
      existingContractAddress,
      releaseId,
    );

    const transactionHash = await purchaseAlbumWithValue(
      existingContractAddress,
      chain_id,
      BigInt(albumId),
      recipient,
      finalPurchasePrice,
      referrerId,
    );

    if (paypalOrderId) {
      updateLogPurchaseStatus(paypalOrderId, "confirmed", {
        transactionHash,
        error: null,
      });
    }

    alertAlbumPurchase(
      releaseId,
      recipient as Address,
      finalPurchasePrice,
      chain_id,
    );
  } catch (e) {
    if (e instanceof CustomError) {
      handlePurchaseError(job, e, releaseId, isDev, chainId);
      if (paypalOrderId) {
        updateLogPurchaseStatus(paypalOrderId, "error", {
          transactionHash: null,
          error: (e as CustomError).code,
        });
      }
    }
    throw e;
  } finally {
    await releaseAlbumLock(releaseId);
  }
  job.updateProgress(100);
};

export const purchaseCRAlbumWorker = new Worker(
  PURCHASE_CR_ALBUM_QUEUE_NAME,
  purchaseCRAlbumProcessor,
  {
    connection: redisConnectionUpload,
    concurrency: 10,
  },
);

export const purchaseCRAlbumWorkerEvents = initJobEvents(
  purchaseCRAlbumWorker,
  "purchase-cr-album",
);
