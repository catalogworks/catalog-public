import { SUBMIT_7702_UPGRADE_QUEUE_NAME } from "../config/queue";

import {
  MISSING_SIGNATURES,
  NO_EXISTING_CR_CONTRACT_YET,
  type JobError,
} from "../constants/jobErrors";
import { baseSepolia } from "viem/chains";

import { type Job, Worker } from "bullmq";
import type { Submit7702UpgradeJobData } from "../types/validation/submit7702Upgrade";

import { redisConnectionUpload } from "../config/redis";
import { createScopedClog } from "../utils/logging";
import { initJobEvents } from "../utils/jobs/jobEvents";
import { CustomError } from "../utils/jobs/jobErrors";
import { submit7702UpgradeWithSignature } from "../utils/engine/submit7702Upgrade";

export const submit7702UpgradeLogger = createScopedClog(
  "[submit-7702-upgrade]",
);

const handleSubmit7702UpgradeError = async (
  _job: Job<Submit7702UpgradeJobData>,
  jobError: JobError,
) => {
  // TODO - handle each error code, retrying transactions if applicable
  submit7702UpgradeLogger("red", "observe", "error", `error code: ${jobError}`);
};

/**
 * job processor for submit7702Upgrade worker
 * */
const submit7702UpgradeProcessor = async (
  job: Job<Submit7702UpgradeJobData>,
) => {
  job.updateProgress(10);

  const { userId, upgradingAddress, upgradeSignature, uuid, chainId } =
    job.data;

  try {
    submit7702UpgradeLogger(
      "green",
      "observe",
      "info",
      `processing 7702 upgrade for user: ${userId} on chain: ${chainId}`,
    );

    // execute onchain tx via engine
    const txHash = await submit7702UpgradeWithSignature(
      upgradingAddress as `0x${string}`,
      upgradeSignature,
      userId as `0x${string}`,
      chainId,
    );

    submit7702UpgradeLogger(
      "green",
      "observe",
      "info",
      `completed 7702 upgrade for user: ${userId} on chain: ${chainId} with txHash: ${txHash}`,
    );

    job.updateProgress(100);
    return txHash;
  } catch (error) {
    if (error instanceof CustomError) {
      const customError = error as CustomError;
      await handleSubmit7702UpgradeError(job, customError.code);
    }
    job.updateProgress(100);
    submit7702UpgradeLogger(
      "red",
      "observe",
      "error",
      `failed 7702 upgrade for user: ${userId} on chain: ${chainId} with error: ${error}`,
    );
    throw error;
  }
};

export const submit7702UpgradeWorker = new Worker<Submit7702UpgradeJobData>(
  SUBMIT_7702_UPGRADE_QUEUE_NAME,
  submit7702UpgradeProcessor,
  { connection: redisConnectionUpload },
);

export const submit7702UpgradeWorkerEvents = initJobEvents(
  submit7702UpgradeWorker,
  "submit-7702-upgrade",
);
