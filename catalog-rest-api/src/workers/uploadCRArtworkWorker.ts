import { type Job, Worker } from "bullmq";
import type { MimeTypes } from "../types/mimeTypes";
import { redisConnectionUpload } from "../config/redis";
import { removeSavedJobFiles } from "../utils/files/fileUtils";
import type { Static } from "elysia";
import { publicPath } from "../utils/files/fileUtils";
import {
  uploadToArweaveServices,
  type ArweaveResult,
} from "../utils/upload/arweave";
import { createScopedClog } from "../utils/logging";
import { initJobEvents } from "../utils/jobs/jobEvents";
import { UPLOAD_ARTWORK_QUEUE_NAME } from "../config/queue";
import type { UploadArtworkJobDataSchema } from "../types/validation/uploadJobData";
import { getIrys } from "../config/arweave";

const uploadLogger = createScopedClog("[upload-cr-artwork]");

type ImageUploadResult = ArweaveResult & {
  mimeType: MimeTypes;
};

export type UploadCRArtworkJobData = Static<typeof UploadArtworkJobDataSchema>;

/**
 * Uploads the release's artwork to arweave
 * @param fileName - filename of artwork to upload
 * @param filePath - filePath of artwork to upload
 * @returns arweave tx id and mimetype of artwork
 */
const uploadImageToArweave = async (
  fileName: string,
  filePath: string,
  isDev: boolean,
): Promise<ImageUploadResult> => {
  const relativeFilePath = `${publicPath}/${filePath}`;
  const file = Bun.file(relativeFilePath);

  const irys = await getIrys(isDev);
  const arweaveResult = await uploadToArweaveServices(irys, relativeFilePath, {
    fileName: fileName,
    mimeType: file.type as MimeTypes,
  });

  // append mimetype of image to arweave result
  return {
    ...arweaveResult,
    mimeType: file.type as MimeTypes,
  };
};

const uploadCRArtworkProcessor = async (job: Job<UploadCRArtworkJobData>) => {
  uploadLogger("green", "observe", "info", "new job to upload image");
  job.updateProgress(10);

  const jobData = job.data;
  const artworkArweaveResult = await uploadImageToArweave(
    jobData.imageFileName,
    jobData.imageFilePath,
    jobData.isDev,
  );

  job.updateProgress(95);

  uploadLogger(
    "green",
    "observe",
    "info",
    `finished uploading image to arweave -> ${artworkArweaveResult.txId}`,
  );

  await removeSavedJobFiles([jobData.imageFilePath]);

  jobData.artworkTxId = artworkArweaveResult.txId;
  jobData.artworkMimeType = artworkArweaveResult.mimeType;

  job.updateData(jobData);
  job.updateProgress(100);
};

export const uploadCRArtworkWorker = new Worker(
  UPLOAD_ARTWORK_QUEUE_NAME,
  uploadCRArtworkProcessor,
  { connection: redisConnectionUpload },
);

export const uploadCRArtworkWorkerEvents = initJobEvents(
  uploadCRArtworkWorker,
  "upload-cr-artwork",
);
