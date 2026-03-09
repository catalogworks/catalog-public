import type { CreateAndUploadOptions } from "@irys/sdk/build/esm/common/types";
import { Readable } from "node:stream";
import type { MimeTypes } from "../../types/mimeTypes";
import {
  getIrys,
  checkIrysBalanceAndFundInputPrice,
} from "../../config/arweave";
import type { NodeIrys } from "@irys/sdk/bundle";
import type { Job } from "bullmq";
import { CustomError } from "../jobs/jobErrors";
import { ERROR_UPLOADING_TO_ARWEAVE } from "../../constants/jobErrors";

interface ArweaveServiceFileParams {
  fileName: string;
  compressed?: boolean;
  mimeType: MimeTypes;
  rootTxId?: string;
}

export interface ArweaveResult {
  txId: string;
}

export const toArweaveURI = (txId: string) => `ar://${txId}`;

/**
 * Uploads multiple files to arweave at once, using a bundler
 * */
export const uploadMultipleFilesToArweave = async (
  irys: NodeIrys,
  files: Array<{
    path: string;
    params: ArweaveServiceFileParams;
  }>,
): Promise<ArweaveResult[]> => {
  try {
    const transactions = await Promise.all(
      files.map(async ({ path, params }) => {
        const file = Bun.file(path);
        if (file.size === 0) throw new Error(`File is empty: ${path}`);

        // TODO - is it possible to stream using Readable.fromWeb(file.stream()) here?
        const buffer = Buffer.from(await file.arrayBuffer());
        const tx = irys.createTransaction(buffer, {
          tags: [
            { name: "Content-Type", value: params.mimeType },
            { name: "File-Name", value: params.fileName }, // Add filename to help identify files
            ...(params.rootTxId
              ? [{ name: "Root-TX", value: params.rootTxId }]
              : []),
          ],
        });
        await tx.sign();
        return tx;
      }),
    );

    // Bundle and upload all transactions
    // TODO - store the receipt, for cost-analysis
    await irys.uploader.uploadBundle(transactions);
    return transactions.map((tx) => ({ txId: `ar://${tx.id}` }));
  } catch (error) {
    console.error(error);
    if (error instanceof Error) {
      throw new CustomError(ERROR_UPLOADING_TO_ARWEAVE, error.message);
    }
    throw error;
  }
};

export const uploadToArweaveServices = async (
  irys: NodeIrys,
  filePath: string,
  arweaveParams: ArweaveServiceFileParams,
): Promise<ArweaveResult> => {
  try {
    const bunFile = Bun.file(filePath);

    console.log("loading bun.file ", filePath, bunFile.size);

    const size = bunFile.size;
    if (size === 0) {
      throw new Error("File is empty");
    }

    const options: CreateAndUploadOptions = {
      tags: [
        {
          name: "Content-Type",
          value: arweaveParams.mimeType,
        },
      ],
    };

    if (arweaveParams.rootTxId && options.tags) {
      options.tags.push({
        name: "Root-TX",
        value: arweaveParams.rootTxId,
      });
    }

    const response = await irys.upload(
      Readable.fromWeb(bunFile.stream()),
      options,
    );

    return {
      txId: `ar://${response.id}`,
    };
  } catch (error) {
    console.error(error);
    if (error instanceof Error) {
      throw new CustomError(ERROR_UPLOADING_TO_ARWEAVE, error.message);
    }
    throw error;
  }
};

interface ProgressNotifier {
  job: Job;
  start: number;
  end: number;
}

const updateProgress = (
  progressNotifier: ProgressNotifier,
  index: number,
  length: number,
) => {
  const { job, start, end } = progressNotifier;
  job.updateProgress(start + (end - start) * (index / length));
};

/**
 * Uploads multiple JSONs to arweave via a single bundle
 * */
export const bulkUploadJSONToArweaveServices = async (
  isDev: boolean,
  jsonStrings: string[],
  rootTxIds: (string | null)[],
  progressNotifier?: ProgressNotifier,
): Promise<ArweaveResult[]> => {
  try {
    const irys = await getIrys(isDev);
    if (progressNotifier) {
      updateProgress(progressNotifier, 0, jsonStrings.length);
    }

    const a = new Date().getTime();
    // Create transactions for each JSON
    const transactions = await Promise.all(
      jsonStrings.map(async (jsonString, i) => {
        const buffer = Buffer.from(jsonString);
        const tx = irys.createTransaction(buffer, {
          tags: [
            { name: "Content-Type", value: "application/json" },
            ...(rootTxIds[i]
              ? [{ name: "Root-TX", value: rootTxIds[i] as string }]
              : []),
          ],
        });
        await tx.sign();
        return tx;
      }),
    );
    const b = new Date().getTime();
    console.log("signing bulk json took %s ms", b - a);

    if (progressNotifier) {
      updateProgress(
        progressNotifier,
        jsonStrings.length / 2,
        jsonStrings.length,
      );
    }

    // Upload bundle
    await irys.uploader.uploadBundle(transactions);
    const c = new Date().getTime();
    console.log("bundle upload took %s ms", c - b);

    if (progressNotifier) {
      updateProgress(progressNotifier, jsonStrings.length, jsonStrings.length);
    }

    return transactions.map((tx, i) => ({
      txId: rootTxIds[i] ? `ar://${rootTxIds[i]}` : `ar://${tx.id}`,
    }));
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const extractArweaveTxIdFromURI = (
  existingLosslessRef: string,
): string | undefined => {
  if (existingLosslessRef.startsWith("ar://")) {
    return existingLosslessRef.slice("ar://".length);
  }
  throw new Error("inputted arweave URI does not start with ar://");
};
