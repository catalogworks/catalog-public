export type EngineErrorCode =
  | "BAD_REQUEST"
  | "NOT_FOUND"
  | "INTERNAL_SERVER_ERROR";

export type EngineError = {
  message: string;
  code: EngineErrorCode;
  statusCode: number;
};

export type EngineTransactionStatus =
  | "mined"
  | "errored"
  | "cancelled"
  | "processed"
  | "queued"
  | "sent"
  | "retried";

export type TransactionId = `0x${string}`;

export type EngineTransactionStatusResponse =
  | {
      result:
        | {
            status: "mined";
            transactionHash: TransactionId;
          }
        | {
            status: Exclude<EngineTransactionStatus, "mined">;
            transactionHash?: never;
          };
      error?: never;
    }
  | {
      error: EngineError;
      result?: never;
    };

export type EngineWriteResponse =
  | {
      result: {
        queueId: string;
      };
      error?: never;
    }
  | {
      error: EngineError;
      result?: never;
    };
