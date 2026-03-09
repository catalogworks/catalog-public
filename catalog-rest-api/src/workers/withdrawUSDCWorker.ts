// Constants
import { WITHDRAW_USDC_QUEUE_NAME } from "../config/queue";

// Types
import { type Job, Worker } from "bullmq";
import type { WithdrawUSDCJobData } from "../types/validation/withdrawUSDC";

// Utils
import { redisConnectionUpload } from "../config/redis";
import { createScopedClog } from "../utils/logging";
import { initJobEvents } from "../utils/jobs/jobEvents";
import { withdrawUSDC } from "../utils/engine/withdrawUSDC";
import { splitSignature } from "../utils/engine/splitSignature";
import { getAddress } from "viem";
import { CustomError } from "../utils/jobs/jobErrors";
import type { SupportedChainId } from "../types/chains";
import { notifyDiscord } from "../utils/discord";
import { base } from "viem/chains";

export const withdrawLogger = createScopedClog("[withdraw-usdc]");

const handleWithdrawError = (
  _job: Job<WithdrawUSDCJobData>,
  error: CustomError,
  userId: string,
  chainId: SupportedChainId,
) => {
  withdrawLogger("red", "observe", "error", `error code: ${error.code}`);
  notifyDiscord("/withdrawUSDC", error, {
    notifyEng: chainId === base.id,
    userId,
    chainId,
  });
};

/**
 * job processor for withdrawUSDC worker
 * */
const withdrawUSDCProcessor = async (job: Job<WithdrawUSDCJobData>) => {
  job.updateProgress(10);

  const data = job.data;
  try {
    const { v, r, s } = splitSignature(data.signature as `0x${string}`);
    const txHash = await withdrawUSDC({
      fromAddress: getAddress(data.userId as `0x${string}`),
      toAddress: getAddress(data.recipient as `0x${string}`),
      validAfter: data.validAfter,
      validBefore: data.validBefore,
      nonce: data.nonce as `0x${string}`,
      value: data.value,
      r,
      s,
      v,
      chainId: data.chainId,
    });
    job.data.transactionHash = txHash;
    await job.updateData(job.data);
    job.updateProgress(100);
  } catch (e) {
    if (e instanceof CustomError) {
      handleWithdrawError(job, e, data.userId, data.chainId);
    }
    throw e;
  }

  return true;
};

export const withdrawUSDCWorker = new Worker(
  WITHDRAW_USDC_QUEUE_NAME,
  withdrawUSDCProcessor,
  {
    connection: redisConnectionUpload,
    concurrency: 5,
  },
);

export const withdrawUSDCWorkerEvents = initJobEvents(
  withdrawUSDCWorker,
  "withdraw-usdc",
);
