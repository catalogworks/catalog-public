// Constants
import { DISTRIBUTE_SPLITS_QUEUE_NAME } from "../config/queue";
import { usdcDeployments } from "../constants/usdc";

// Types
import { type Job, Worker } from "bullmq";
import type { DistributeSplitsJobData } from "../types/validation/distributeSplits";
import type { SupportedChainId } from "../types/chains";
import type { SplitsCreation } from "../types/splits";

// Utils
import { redisConnectionUpload } from "../config/redis";
import { createScopedClog } from "../utils/logging";
import { initJobEvents } from "../utils/jobs/jobEvents";
import { CustomError } from "../utils/jobs/jobErrors";
import { getSplitsForRecipientAddress } from "../queries/getSplitsForRecipientAddress";
import {
  distributeSplits,
  prepareSplitsDistribution,
  prepareSplitsForMulticall,
} from "../utils/engine/distributeSplit";

export const distributeSplitsLogger = createScopedClog("[distribute-splits]");

/**
 * handles custom error-codes that arise while attempting to distribute
 * */
const handleDistributeError = (
  job: Job<DistributeSplitsJobData>,
  error: CustomError,
) => {
  // TODO - handle each error code, preventing the retrying transactions if applicable.
  distributeSplitsLogger(
    "red",
    "observe",
    "error",
    `error code: ${error.code}`,
  );
};

/**
 * job processor for distributeSplits worker
 * */
const distributeSplitsProcessor = async (job: Job<DistributeSplitsJobData>) => {
  try {
    const { userId, splitAddresses, uuid, chainId } = job.data;

    const splitRecipient = userId
      .toLowerCase()
      .replace("0x", "") as `0x${string}`;

    const splits = await getSplitsForRecipientAddress(
      splitRecipient,
      chainId as SupportedChainId,
    );

    if (!splits || splits.length === 0) {
      if (job && job.attemptsMade >= 3) {
        distributeSplitsLogger(
          "red",
          "zoinks",
          "warn",
          `discarding splits distribution job after 3 attempts for user: ${userId} splitAddresses: ${splitAddresses} chainId: ${chainId} (no splits found in db)`,
        );
        job.discard();
      }
      throw new Error("splits did not exist");
    }

    let filteredSplits: SplitsCreation[];
    if (splitAddresses && splitAddresses.length > 0) {
      // filter based on known split addresses w/ balance
      filteredSplits = splits.filter((split) =>
        splitAddresses.includes(split.split_address),
      );
    } else {
      // just distribute all splits my dude
      filteredSplits = splits;
    }

    distributeSplitsLogger(
      "green",
      "observe",
      "info",
      `filtered splits for user: ${userId} splitAddresses: ${filteredSplits.length} chainId: ${chainId}`,
    );

    job.updateProgress(20);

    // prepare function data
    const usdcAddress = usdcDeployments[chainId as SupportedChainId];
    const engineWalletAddress = process.env
      .THIRDWEB_BACKEND_WALLET as `0x${string}`;

    // Split into batches if more than 30 addresses
    const BATCH_SIZE = 50;
    const batches: SplitsCreation[][] = [];

    if (filteredSplits.length > BATCH_SIZE) {
      for (let i = 0; i < filteredSplits.length; i += BATCH_SIZE) {
        batches.push(filteredSplits.slice(i, i + BATCH_SIZE));
      }
      distributeSplitsLogger(
        "green",
        "observe",
        "info",
        `splitting ${filteredSplits.length} splits into ${batches.length} batches for user: ${userId}`,
      );
    } else {
      batches.push(filteredSplits);
    }

    // Process batches sequentially
    for (let batchIndex = 0; batchIndex < batches.length; batchIndex++) {
      const batch = batches[batchIndex];

      distributeSplitsLogger(
        "green",
        "observe",
        "info",
        `processing batch ${batchIndex + 1}/${batches.length} (${
          batch.length
        } splits) for user: ${userId}`,
      );

      const { distribution, addresses } = prepareSplitsDistribution(
        batch,
        usdcAddress,
        engineWalletAddress,
      );

      const progressStart = 20;
      const progressEnd = 100;
      const progressIncrement = (progressEnd - progressStart) / batches.length;
      const currentProgress =
        progressStart + progressIncrement * (batchIndex + 1);

      job.updateProgress(Math.floor(currentProgress));

      const distributionResults = await distributeSplits(
        userId as `0x${string}`,
        chainId as SupportedChainId,
        distribution,
        addresses,
      );

      if (!distributionResults) {
        throw new Error(
          `distribution failed for batch ${batchIndex + 1}/${batches.length}`,
        );
      }

      distributeSplitsLogger(
        "green",
        "observe",
        "info",
        `completed batch ${batchIndex + 1}/${
          batches.length
        } for user: ${userId}`,
      );
    }

    distributeSplitsLogger(
      "green",
      "observe",
      "info",
      `distributed all splits for user: ${userId} splitAddresses: ${splitAddresses} chainId: ${chainId}`,
    );
  } catch (e) {
    if (e instanceof CustomError) {
      handleDistributeError(job, e);
    }
    throw e;
  }
  job.updateProgress(100);
};

export const distributeSplitsWorker = new Worker(
  DISTRIBUTE_SPLITS_QUEUE_NAME,
  distributeSplitsProcessor,
  {
    connection: redisConnectionUpload,
    concurrency: 5,
  },
);

export const distributeSplitsWorkerEvents = initJobEvents(
  distributeSplitsWorker,
  "distribute-splits",
);
