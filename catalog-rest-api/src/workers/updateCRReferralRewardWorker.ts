import { UPDATE_CR_REFERRAL_REWARD_QUEUE_NAME } from "../config/queue";
import {
  MISSING_SIGNATURES,
  NO_EXISTING_CR_CONTRACT_YET,
  type JobError,
} from "../constants/jobErrors";
import { baseSepolia } from "viem/chains";

// Types
import { type Job, Worker } from "bullmq";
import type { UpdateCRReferralRewardJobData } from "../types/validation/updateCRReferralReward";

// Utils
import { redisConnectionUpload } from "../config/redis";
import { createScopedClog } from "../utils/logging";
import { initJobEvents } from "../utils/jobs/jobEvents";
import { getCRContractForUser } from "../queries/getCRContractForUser";
import { CustomError } from "../utils/jobs/jobErrors";
import {
  setReferralRewardOnContract,
  setReferralRewardOnContractWithSignature,
} from "../utils/engine/setReferralReward";

export const updateCRReferralRewardLogger = createScopedClog(
  "[update-cr-referral-reward]",
);

const handleReferralRewardUpdateError = async (
  _job: Job<UpdateCRReferralRewardJobData>,
  jobError: JobError,
) => {
  // TODO - handle each error code, retrying transactions if applicable
  updateCRReferralRewardLogger(
    "red",
    "observe",
    "error",
    `error code: ${jobError}`,
  );
};

/**
 * job processor for updateCRReferralReward worker
 * */

const updateCRReferralRewardProcessor = async (
  job: Job<UpdateCRReferralRewardJobData>,
) => {
  job.updateProgress(10);

  const { userId, enabled, chainId } = job.data;

  try {
    const { contract_address: existingContractAddress } =
      await getCRContractForUser(userId, chainId);

    updateCRReferralRewardLogger(
      "green",
      "observe",
      "info",
      `fetched existing contract_address for user: ${job.data.userId} contract_address: ${existingContractAddress}`,
    );

    if (!existingContractAddress) {
      throw new CustomError(
        NO_EXISTING_CR_CONTRACT_YET,
        "no existing CR contract yet",
      );
    }

    // execute onchain tx via engine
    const { txHash, status } = await setReferralRewardOnContract(
      existingContractAddress,
      chainId,
      userId as `0x${string}`,
      enabled,
    );

    updateCRReferralRewardLogger(
      "green",
      "observe",
      "info",
      `set referral reward on contract: ${existingContractAddress} with txHash: ${txHash}`,
    );

    return txHash;
  } catch (error) {
    if (error instanceof CustomError) {
      const customError = error as CustomError;
      await handleReferralRewardUpdateError(job, customError.code);
    }
    job.updateProgress(100);
    updateCRReferralRewardLogger(
      "red",
      "observe",
      "error",
      `failed to update referral reward for user: ${userId} with error: ${error}`,
    );
    throw error;
  }
};

export const updateCRReferralRewardWorker = new Worker(
  UPDATE_CR_REFERRAL_REWARD_QUEUE_NAME,
  updateCRReferralRewardProcessor,
  { connection: redisConnectionUpload },
);

export const updateCRReferralRewardWorkerEvents = initJobEvents(
  updateCRReferralRewardWorker,
  "update-cr-referral-reward",
);
