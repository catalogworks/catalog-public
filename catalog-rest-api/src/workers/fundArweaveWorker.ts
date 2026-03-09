// Constants
import { FUND_ARWEAVE_QUEUE_NAME } from "../config/queue";

// Types
import { type Job, Worker } from "bullmq";

// Utils
import { redisConnectionUpload } from "../config/redis";
import { createScopedClog } from "../utils/logging";
import { initJobEvents } from "../utils/jobs/jobEvents";
import type { FundArweaveJobData } from "../types/validation/fundArweave";
import { getIrys } from "../config/arweave";
import { alertDiscordFundRequest } from "../utils/discord";

export const fundLogger = createScopedClog("[fund-arweave]");
/**
 * job processor for fundArweave worker
 * */
const fundArweaveProcessor = async (job: Job<FundArweaveJobData>) => {
  fundLogger(
    "green",
    "observe",
    "info",
    `Funding irys node (isDev=${job.data.isDev}) for amount=${job.data.amount} ETH`,
  );
  const irys = await getIrys(job.data.isDev);
  if (job.data.amount > 0.1) {
    throw new Error(`Can only fund up to 0.1 eth`);
  }
  job.updateProgress(10);
  await alertDiscordFundRequest(
    job.data.amount.toString(),
    job.data.isDev ? "sepolia" : "mainnet",
  );
  const fundTx = await irys.fund(irys.utils.toAtomic(job.data.amount));
  job.data.fundTxHash = fundTx.id;
  job.updateData(job.data);
  job.updateProgress(100);
  return true;
};

export const fundArweaveWorker = new Worker(
  FUND_ARWEAVE_QUEUE_NAME,
  fundArweaveProcessor,
  {
    connection: redisConnectionUpload,
    concurrency: 1,
  },
);

export const fundArweaveWorkerEvents = initJobEvents(
  fundArweaveWorker,
  "fund-arweave",
);
