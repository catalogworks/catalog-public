import {
  ENGINE_CONTRACT_WRITE_TRANSACTION_FAILED,
  ENGINE_TRANSACTION_WRITE_FAILED,
  ENGINE_TRANSACTION_NOT_MINED,
} from "../../constants/jobErrors";
import { CustomError } from "../jobs/jobErrors";
import { engineLogger } from "./logger";
import {
  sendContractWriteToEngine,
  sendTransactionWriteToEngine,
  type ContractWriteRequest,
  type TransactionWriteRequest,
} from "./sendTransaction";
import { waitForTransactionComplete } from "./waitForTransactionComplete";

export const executeWriteContractAndWait = async (
  userId: string,
  writeContractRequest: ContractWriteRequest,
) => {
  const queueId = await sendContractWriteToEngine(writeContractRequest);

  engineLogger(
    "green",
    "observe",
    "info",
    `sent and received queueId=${queueId}`,
  );

  const res = await waitForTransactionComplete(queueId);

  if (res.error) {
    // TODO - handle case where we get a engine-specific error
    engineLogger(
      "red",
      "zoinks",
      "error",
      `failed engine transaction for userId:${userId} error:${res.error.code}`,
    );
    throw new CustomError(
      ENGINE_CONTRACT_WRITE_TRANSACTION_FAILED,
      "Engine call failed",
    );
  }

  if (res.result.status !== "mined") {
    // transaction completed but was not mined
    console.log(res);
    throw new CustomError(
      ENGINE_TRANSACTION_NOT_MINED,
      "transaction not mined ",
    );
  }

  engineLogger(
    "green",
    "observe",
    "info",
    `completed transaction with status:${res.result?.status} and txId:${res.result?.transactionHash}`,
  );

  return res.result.transactionHash;
};

export const executeWriteTransactionAndWait = async (
  userId: string,
  writeTransactionRequest: TransactionWriteRequest,
) => {
  const queueId = await sendTransactionWriteToEngine(writeTransactionRequest);

  engineLogger(
    "green",
    "observe",
    "info",
    `sent and received queueId=${queueId}`,
  );

  const res = await waitForTransactionComplete(queueId);

  if (res.error) {
    // TODO - handle case where we get a engine-specific error
    engineLogger(
      "red",
      "zoinks",
      "error",
      `failed engine transaction for userId:${userId} error:${res.error.code}`,
    );
    throw new CustomError(
      ENGINE_TRANSACTION_WRITE_FAILED,
      "Engine call failed",
    );
  }

  if (res.result.status !== "mined") {
    // transaction completed but was not mined
    console.log(res);
    throw new CustomError(
      ENGINE_TRANSACTION_NOT_MINED,
      "transaction not mined ",
    );
  }

  engineLogger(
    "green",
    "observe",
    "info",
    `completed transaction with status:${res.result?.status} and txId:${res.result?.transactionHash}`,
  );

  return res.result.transactionHash;
};
