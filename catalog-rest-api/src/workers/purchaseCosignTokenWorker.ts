// Constants
import { PURCHASE_COSIGN_TOKEN_QUEUE_NAME } from "../config/queue";

// Types
import { type Job, Worker } from "bullmq";
import type { PurchaseCosignTokenJobData } from "../types/validation/onPurchaseCosignToken";
import { FAILED_TO_DECODE_LOGS } from "../constants/jobErrors";

// Utils
import { redisConnectionUpload } from "../config/redis";
import { createScopedClog } from "../utils/logging";
import { initJobEvents } from "../utils/jobs/jobEvents";
import { CustomError } from "../utils/jobs/jobErrors";
import { getCosignTokenForTrackId } from "../queries/getCosignTokenForTrackId";
import { purchaseCosignToken } from "../utils/engine/purchaseCosignToken";
import { updateLogPurchaseStatus } from "../utils/pg/logPurchase";

export const purchaseCosignTokenLogger = createScopedClog(
  "[purchase-cosign-token]",
);

const handlePurchaseError = (
  job: Job<PurchaseCosignTokenJobData>,
  error: CustomError,
) => {
  purchaseCosignTokenLogger(
    "red",
    "observe",
    "error",
    `error code: ${error.code}`,
  );
  // @todo : discard job if error requires it
};

/**
 * job procesor for purchaseCosignToken worker
 */
const purchaseCosignTokenProcessor = async (
  job: Job<PurchaseCosignTokenJobData>,
) => {
  const {
    trackId,
    userId,
    chainId,
    referralAddress0,
    referralAddress1,
    paypalOrderId,
  } = job.data;

  try {
    const recipient = userId as `0x${string}`;

    const cosignToken = await getCosignTokenForTrackId(trackId, chainId);

    if (!cosignToken) {
      throw new Error("cosign token does not exist for this trackId");
    }

    const { token_id, contract_address } = cosignToken;

    if (!token_id) {
      throw new Error("token_id not found in cosign token");
    }

    if (!contract_address) {
      throw new Error("contract_address not found in cosign token");
    }

    purchaseCosignTokenLogger(
      "green",
      "observe",
      "info",
      `fetched cosign token for trackId: ${trackId} on chainId: ${chainId} - token_id: ${token_id} - contract_address: ${contract_address}`,
    );

    job.updateProgress(20);

    const transactionHash = await purchaseCosignToken(
      contract_address,
      token_id,
      recipient,
      chainId,
      referralAddress0,
      referralAddress1,
    );

    if (paypalOrderId) {
      updateLogPurchaseStatus(paypalOrderId, "confirmed", {
        transactionHash,
        error: null,
      });
    }
  } catch (e) {
    if (e instanceof CustomError) {
      // handle if possible
      handlePurchaseError(job, e);

      if (paypalOrderId) {
        updateLogPurchaseStatus(paypalOrderId, "error", {
          transactionHash: null,
          error: (e as CustomError).code,
        });
      }
    }
    throw e;
  }
  job.updateProgress(100);
};

export const purchaseCosignTokenWorker = new Worker(
  PURCHASE_COSIGN_TOKEN_QUEUE_NAME,
  purchaseCosignTokenProcessor,
  {
    connection: redisConnectionUpload,
    concurrency: 10,
  },
);

export const purchaseCosignTokenWorkerEvents = initJobEvents(
  purchaseCosignTokenWorker,
  "purchase-cosign-token",
);
