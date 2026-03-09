// Constants
import { DEPLOY_CR_CONTRACT_QUEUE_NAME } from "../config/queue";
import { baseSepolia } from "viem/chains";

// Types
import { type Job, Worker } from "bullmq";
import type { DeployCRContractJobData } from "../types/validation/deployCRContract";

// Utils
import { redisConnectionUpload } from "../config/redis";
import { createScopedClog } from "../utils/logging";
import { initJobEvents } from "../utils/jobs/jobEvents";

import { getCRContractForUser } from "../queries/getCRContractForUser";
import { insertCRContractForUser } from "../mutations/insertCRContractForUser";
import { decryptToken } from "../utils/auth/encryption";
import { deployCRContractForUser } from "../utils/engine/deployCRContractForUser";
import { CustomError } from "../utils/jobs/jobErrors";
import { MISSING_SIGNATURES, type JobError } from "../constants/jobErrors";
import { notifyDiscord } from "../utils/discord";
import type { SupportedChainId } from "../types/chains";
import { getPublicReleasesCount } from "../queries/getPublicReleasesCount";
import type { Address } from "viem";

export const deployLogger = createScopedClog("[deploy-cr-contract]");

const handleDeployError = async (
  job: Job<DeployCRContractJobData>,
  error: CustomError,
  userId: string,
  isDev: boolean,
  chainId?: SupportedChainId,
) => {
  // TODO - handle each error code, retrying transactions if applicable
  deployLogger("red", "observe", "error", `error code: ${error.code}`);
  notifyDiscord("/deployCRContract", error, {
    notifyEng: !isDev,
    userId,
    chainId,
  });
};

/**
 * job processor for deployCRContract worker
 * */
const deployCRContractProcessor = async (job: Job<DeployCRContractJobData>) => {
  deployLogger(
    "green",
    "observe",
    "info",
    `deploying cr-contract for user: ${job.data.userId} jobId: ${job.id}`,
  );
  job.updateProgress(10);

  const { userId, chainId } = job.data;
  const isDev = chainId === baseSepolia.id;
  try {
    const {
      lazyReferralRewardsEnabled,
      contract_address: existingContractAddress,
      signature,
    } = await getCRContractForUser(userId, chainId);

    deployLogger(
      "green",
      "observe",
      "info",
      `fetched existing contract_address for user: ${job.data.userId} contract_address: ${existingContractAddress}`,
    );

    if (existingContractAddress) {
      // we already have a contract here
      job.data.contractAddress = existingContractAddress;
      job.updateData(job.data);
      job.updateProgress(100);
      return;
    }

    if (!signature) {
      const numberOfPublicReleases = await getPublicReleasesCount(
        userId as Address,
        chainId,
      );
      if (numberOfPublicReleases === 0) {
        // only private releases for this account, so no signatures is expected
        // exit early with no notification
        job.updateProgress(100);
        return;
      }
      throw new CustomError(
        MISSING_SIGNATURES,
        "missing signatures for deploying CRC",
      );
    }

    const deployedContractAddress = await deployCRContractForUser(
      userId as `0x${string}`,
      signature,
      chainId,
      lazyReferralRewardsEnabled,
    );
    deployLogger(
      "green",
      "observe",
      "info",
      `successfully deployed cr-contract for user: ${job.data.userId} contract_address: ${deployedContractAddress}`,
    );

    const decryptedToken = decryptToken(job.data.bearerEncrypted);
    await insertCRContractForUser(
      {
        user_id: userId,
        contract_address: deployedContractAddress.toLowerCase(),
        chain_id: chainId,
      },
      decryptedToken,
    );

    job.updateProgress(100);
  } catch (error) {
    if (error instanceof CustomError) {
      const customError = error as CustomError;
      await handleDeployError(job, customError, userId, isDev, chainId);
    }
    job.updateProgress(100);
    deployLogger(
      "red",
      "observe",
      "error",
      `failed to deploy cr-contract for user: ${job.data.userId} jobId: ${job.id}`,
    );

    throw error;
  }
};

export const deployCRContractWorker = new Worker(
  DEPLOY_CR_CONTRACT_QUEUE_NAME,
  deployCRContractProcessor,
  { connection: redisConnectionUpload },
);

export const deployCRContractWorkerEvents = initJobEvents(
  deployCRContractWorker,
  "deploy-cr-contract",
);
