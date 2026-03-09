// Constants
import { SETUP_CR_TRACK_QUEUE_NAME } from "../config/queue";

// Types
import { type Job, Worker } from "bullmq";
import type { SetupCRTrackJobData } from "../types/validation/setupCRTrack";

// Utils
import { redisConnectionUpload } from "../config/redis";
import { createScopedClog } from "../utils/logging";
import { initJobEvents } from "../utils/jobs/jobEvents";
import { getTrackWithSignatures } from "../queries/getTrackDataForId";
import { CustomError } from "../utils/jobs/jobErrors";
import { MISSING_SIGNATURES } from "../constants/jobErrors";
import { setupCRTrack } from "../utils/engine/setupCRTrack";
import { notifyDiscord } from "../utils/discord";
import { baseSepolia } from "viem/chains";
import type { SupportedChainId } from "../types/chains";

export const setupCRTrackLogger = createScopedClog("[setup-cr-track]");

const handleSetupError = async (
  _job: Job<SetupCRTrackJobData>,
  error: CustomError,
  trackId: string,
  isDev: boolean,
  chainId?: SupportedChainId | undefined,
) => {
  // TODO - handle each error code, retrying transactions if applicable
  setupCRTrackLogger("red", "observe", "error", `error code: ${error.code}`);

  notifyDiscord("/setupCRTrack", error, {
    trackId,
    notifyEng: !isDev,
    chainId,
  });
};

/**
 * job processor for setupCRTrack worker
 * */
const setupCRTrackProcessor = async (job: Job<SetupCRTrackJobData>) => {
  const jobStartTime = new Date().getTime();
  const { trackId } = job.data;

  // TODO - use lock once other PR is merged

  /** This is called prior to a any injected wallet track purchase
      Case A. Track is not on-chain already (and thus lzPurchaseTokenWithValue will be used)
        - check if there are any splits that need relaying
      Case B. Track is on-chain already (and thus purchaseTokenWithValue will be used)
        - check if there are any updates to be relayed (including splits)
  */

  let isDev = false;
  let chainId: SupportedChainId | undefined = undefined;
  try {
    const trackAndSignatures = await getTrackWithSignatures(trackId);

    if (!trackAndSignatures) {
      throw new CustomError(
        MISSING_SIGNATURES,
        "track does not exist - needs custom error",
      );
    }

    isDev = trackAndSignatures.chain_id === baseSepolia.id;
    chainId = trackAndSignatures.chain_id;

    await setupCRTrack({
      artistId: trackAndSignatures.artist.id,
      jobId: job.id || job.data.userId,
      trackAndSignatures,
      useLockIfNeeded: true,
    });
  } catch (error) {
    if (error instanceof CustomError) {
      const customError = error as CustomError;
      await handleSetupError(job, customError, trackId, isDev, chainId);
    }

    setupCRTrackLogger(
      "red",
      "observe",
      "error",
      `failed to setup cr track for user: ${job.data.userId} releaseId: ${job.data.trackId} jobId: ${job.id}`,
    );

    throw error;
  } finally {
    const jobEndTime = new Date().getTime();
    console.log(`setup-cr-track took ${jobEndTime - jobStartTime}ms`);
  }
  job.updateProgress(100);
};

export const setupCRTrackWorker = new Worker(
  SETUP_CR_TRACK_QUEUE_NAME,
  setupCRTrackProcessor,
  { connection: redisConnectionUpload, concurrency: 10 },
);

export const setupCRTrackWorkerEvents = initJobEvents(
  setupCRTrackWorker,
  "setup-cr-track",
);
