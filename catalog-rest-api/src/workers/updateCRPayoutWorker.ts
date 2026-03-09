// Constants
import { UPDATE_CR_PAYOUT_ADDRESS_QUEUE_NAME } from "../config/queue";
import {
  MISSING_SIGNATURES,
  NO_EXISTING_CR_CONTRACT_YET,
  type JobError,
} from "../constants/jobErrors";
import { baseSepolia } from "viem/chains";

// Types
import { type Job, Worker } from "bullmq";
import type { SetupCRAlbumJobData } from "../types/validation/setupCRAlbum";
import type { UpdateCRPayoutJobData } from "../types/validation/updateCRPayout";

// Utils
import { redisConnectionUpload } from "../config/redis";
import { createScopedClog } from "../utils/logging";
import { initJobEvents } from "../utils/jobs/jobEvents";
import { getCRContractForUser } from "../queries/getCRContractForUser";
import { decryptToken } from "../utils/auth/encryption";
import { CustomError } from "../utils/jobs/jobErrors";
import { getUpdatePayoutSignatures } from "../queries/getUpdatePayoutSignatures";
import { updatePayoutAddressForTokenOrAlbum } from "../utils/engine/updatePayoutAddressForTokenOrAlbum";
import {
  updatePayoutAddressSignatureTxHash,
  type UpdateAlbumArtistPayoutTransactionHash,
  type UpdateTokenArtistPayoutTransactionHash,
} from "../mutations/updatePayoutAddressSignatureTxHash";

export const updateCRPayoutLogger = createScopedClog("[update-cr-payout]");

const handlePayoutUpdateError = async (
  _job: Job<SetupCRAlbumJobData>,
  jobError: JobError,
) => {
  // TODO - handle each error code, retrying transactions if applicable
  updateCRPayoutLogger("red", "observe", "error", `error code: ${jobError}`);
};

/**
 * job processor for deployCRContract worker
 * */
const updateCRPayoutAddressProcessor = async (
  job: Job<UpdateCRPayoutJobData>,
) => {
  job.updateProgress(10);

  const { userId, releaseId } = job.data;

  try {
    const { contract_address: existingContractAddress } =
      await getCRContractForUser(userId, baseSepolia.id);

    updateCRPayoutLogger(
      "green",
      "observe",
      "info",
      `fetched existing contract_address for user: ${job.data.userId} contract_address: ${existingContractAddress}`,
    );

    if (!existingContractAddress) {
      throw new CustomError(
        NO_EXISTING_CR_CONTRACT_YET,
        "no existing crc for artist yet",
      );
    }

    const decryptedToken = decryptToken(job.data.bearerEncrypted);
    const { updateAlbumPayoutSignature, updateTokenPayoutSignatures } =
      await getUpdatePayoutSignatures(
        releaseId,
        decryptedToken, // i.e. the jwt
      );

    if (!updateAlbumPayoutSignature && !updateTokenPayoutSignatures.length) {
      throw new CustomError(MISSING_SIGNATURES, "no signatures to relay");
    }

    const signatures = [
      ...(updateAlbumPayoutSignature ? [updateAlbumPayoutSignature] : []),
      ...updateTokenPayoutSignatures,
    ];

    const albumTransactions: UpdateAlbumArtistPayoutTransactionHash[] = [];
    const tokenTransactions: UpdateTokenArtistPayoutTransactionHash[] = [];

    for (const signature of signatures) {
      // execute onchain transaction via engine
      const txHash = await updatePayoutAddressForTokenOrAlbum(
        existingContractAddress,
        userId as `0x${string}`,
        signature,
      );

      if (signature.track_id) {
        tokenTransactions.push({
          ...signature,
          track_id: signature.track_id,
          transaction_hash: txHash,
        });
      } else if (signature.release_id) {
        albumTransactions.push({
          ...signature,
          release_id: signature.release_id,
          transaction_hash: txHash,
        });
      }
    }

    await updatePayoutAddressSignatureTxHash(
      albumTransactions,
      tokenTransactions,
      decryptedToken,
    );
  } catch (error) {
    if (error instanceof CustomError) {
      const customError = error as CustomError;
      await handlePayoutUpdateError(job, customError.code);
    }
    job.updateProgress(100);
    updateCRPayoutLogger(
      "red",
      "observe",
      "error",
      `failed to update cr payout for user: ${job.data.userId} releaseId: ${job.data.releaseId} jobId: ${job.id}`,
    );

    throw error;
  }
};

export const updateCRPayoutWorker = new Worker(
  UPDATE_CR_PAYOUT_ADDRESS_QUEUE_NAME,
  updateCRPayoutAddressProcessor,
  { connection: redisConnectionUpload },
);

export const updateCRPayoutWorkerEvents = initJobEvents(
  updateCRPayoutWorker,
  "update-cr-payout",
);
