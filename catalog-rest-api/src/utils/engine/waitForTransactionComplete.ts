import { sleep } from "bun";
import { ENGINE_BASE_URL } from "../../constants/engine";
import type {
  EngineTransactionStatusResponse,
  EngineTransactionStatus,
} from "../../types/engine";
import {
  ENGINE_FETCH_TRANSACTION_STATUS_FAILED,
  ENGINE_TRANSACTION_TIMEOUT,
} from "../../constants/jobErrors";
import { CustomError } from "../jobs/jobErrors";

const MAX_TRIES = 60;
const INTERVAL_TIME = 2000; // 2 sec interval pinging of status
const MAX_FAILURES = 15;
const FAILURE_COOL_OFF_TIME = 8000;

const fetchTransactionStatus = async (queueId: string) => {
  const resp = await fetch(`${ENGINE_BASE_URL}/transaction/status/${queueId}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${process.env.THIRDWEB_ENGINE_ACCESS_TOKEN}`,
    },
  });

  return (await resp.json()) as EngineTransactionStatusResponse;
};

const isTransactionCompleted = (status: EngineTransactionStatus) =>
  ["mined", "errored", "cancelled"].includes(status);

export const waitForTransactionComplete = async (
  queueId: string,
): Promise<EngineTransactionStatusResponse> => {
  let failures = 0;
  for (let i = 0; i < MAX_TRIES; i++) {
    try {
      const res = await fetchTransactionStatus(queueId);
      if (res.error) {
        return res;
      }
      if (isTransactionCompleted(res.result.status)) {
        return res;
      }
      await sleep(INTERVAL_TIME);
    } catch (err) {
      if (failures++ > MAX_FAILURES) {
        throw new CustomError(
          ENGINE_FETCH_TRANSACTION_STATUS_FAILED,
          "Failed too many times trying to fetch transaction status",
        );
      }
      await sleep(FAILURE_COOL_OFF_TIME);
    }
  }

  throw new CustomError(
    ENGINE_TRANSACTION_TIMEOUT,
    "Engine transaction timed out",
  );
};
