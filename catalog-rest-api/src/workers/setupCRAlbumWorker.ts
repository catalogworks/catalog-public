// Constants
import { SETUP_CR_ALBUM_QUEUE_NAME } from "../config/queue";
import {
  NO_EXISTING_CR_CONTRACT_YET,
  ARTIST_PURCHASE_IS_ACTIVE,
} from "../constants/jobErrors";

// Types
import { type Job, Worker } from "bullmq";
import type { SetupCRAlbumJobData } from "../types/validation/setupCRAlbum";

// Utils
import { redisConnectionUpload } from "../config/redis";
import { createScopedClog } from "../utils/logging";
import { initJobEvents } from "../utils/jobs/jobEvents";
import { getCRContractForUser } from "../queries/getCRContractForUser";
import { CustomError } from "../utils/jobs/jobErrors";
import { getReleaseInfo } from "../queries/getReleaseInfo";
import { handlePrePurchaseTokensAndAlbumSetup } from "../utils/engine/handlePrePurchaseTokensAndAlbumSetup";
import { getTracksToSetupOrEdit } from "../utils/engine/getTracksToSetupAndEdit";
import {
  acquireAlbumLockForJobId,
  releaseAlbumLock,
} from "../utils/concurrency/acquireLock";
import { notifyDiscord } from "../utils/discord";
import { baseSepolia } from "viem/chains";
import type { SupportedChainId } from "../types/chains";

export const setupCRAlbumLogger = createScopedClog("[setup-cr-album]");

const handleSetupError = (
  _job: Job<SetupCRAlbumJobData>,
  error: CustomError,
  releaseId: string,
  isDev: boolean,
  chainId?: SupportedChainId,
) => {
  // TODO - handle each error code, retrying transactions if applicable
  setupCRAlbumLogger("red", "observe", "error", `error code: ${error.code}`);

  notifyDiscord("/setupCRAlbum", error, {
    releaseId,
    notifyEng: !isDev,
    chainId,
  });
};

/**
 * job processor for deployCRContract worker
 * */
const setupCRAlbumProcessor = async (job: Job<SetupCRAlbumJobData>) => {
  let isDev = false;
  let chainId: SupportedChainId | undefined = undefined;
  const jobStartTime = new Date().getTime();
  const { releaseId } = job.data;
  const releaseInfo = await getReleaseInfo(releaseId, undefined, true);
  job.updateProgress(10);
  const artistId = releaseInfo.creator_id;

  try {
    if (!releaseInfo.album_id) {
      // if there is no albumId, then we might trigger token setups, which requires synchronization
      const lockAcquired = await acquireAlbumLockForJobId(
        releaseId,
        job.id || job.data.userId,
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

    isDev = releaseInfo.chain_id === baseSepolia.id;
    chainId = releaseInfo.chain_id;

    const { contract_address: existingContractAddress } =
      await getCRContractForUser(artistId, releaseInfo.chain_id);

    job.updateProgress(15);

    setupCRAlbumLogger(
      "green",
      "observe",
      "info",
      `fetched existing contract_address for artist: ${artistId} contract_address: ${existingContractAddress}`,
    );

    if (!existingContractAddress) {
      throw new CustomError(
        NO_EXISTING_CR_CONTRACT_YET,
        "no existing crc for artist yet",
      );
    }

    const { trackIdsToSetup, trackIdsToEdit } =
      getTracksToSetupOrEdit(releaseInfo);

    const albumId = await handlePrePurchaseTokensAndAlbumSetup(
      releaseInfo.album_id,
      releaseInfo.chain_id,
      trackIdsToSetup,
      trackIdsToEdit,
      releaseInfo.creator_id,
      existingContractAddress,
      releaseId,
    );
    job.data.albumId = albumId;
    await job.updateData(job.data);

    // notify client of completion
    job.updateProgress(100);
  } catch (error) {
    console.log("caught error", error);
    if (error instanceof CustomError) {
      handleSetupError(job, error as CustomError, releaseId, isDev, chainId);
    }
    job.updateProgress(100);
    setupCRAlbumLogger(
      "red",
      "observe",
      "error",
      `failed to setup cr album for user: ${job.data.userId} releaseId: ${job.data.releaseId} jobId: ${job.id}`,
    );

    throw error;
  } finally {
    if (artistId) {
      await releaseAlbumLock(releaseId);
    }
    const jobEndTime = new Date().getTime();

    setupCRAlbumLogger(
      "green",
      "observe",
      "info",
      `job took ${jobEndTime - jobStartTime}`,
    );
  }
};

export const setupCRAlbumWorker = new Worker(
  SETUP_CR_ALBUM_QUEUE_NAME,
  setupCRAlbumProcessor,
  {
    connection: redisConnectionUpload,
    concurrency: 10,
  },
);

export const setupCRAlbumWorkerEvents = initJobEvents(
  setupCRAlbumWorker,
  "setup-cr-album",
);
