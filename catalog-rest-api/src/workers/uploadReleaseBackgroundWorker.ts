// Actions
// action for updating release background

// Constants
import { UPLOAD_RELEASE_BACKGROUND_QUEUE_NAME } from "../config/queue";
import { publicPath, removeSavedJobFiles } from "../utils/files/fileUtils";

// Types
import { type Job, Worker } from "bullmq";
import type { MimeTypes } from "../types/mimeTypes";
import type { UploadReleaseBackgroundJobData } from "../types/validation/uploadReleaseBackground";
import { CustomError } from "../utils/jobs/jobErrors";

// Utils
import { detectFileType } from "../../lib/detectFileType";
import { redisConnectionUpload } from "../config/redis";
import { decryptToken } from "../utils/auth/encryption";
import { uploadFileToFilebase } from "../utils/upload/filebase";
import { initJobEvents } from "../utils/jobs/jobEvents";
import { createScopedClog } from "../utils/logging";
import { constructSlug } from "../utils/slug/slug";
import { getFileTypeFromMIME } from "../utils/upload/ipfs";
import { updateReleaseBackground } from "../mutations/updateReleaseBackground";
import { getReleaseInfo } from "../queries/getReleaseInfo";
import { RELEASE_NOT_FOUND, UNAUTHORIZED } from "../constants/jobErrors";

const uploadLogger = createScopedClog("[upload-release-background]");

const prepareUpload = async (job: Job<UploadReleaseBackgroundJobData>) => {
  const jobData = job.data;

  const imageFile = Bun.file(`${publicPath}/${jobData.imageFilePath}`);
  const imageFileArrBuff = await imageFile.arrayBuffer();
  const imageFileBuffer = Buffer.from(imageFileArrBuff);

  const mimeType = await detectFileType(imageFileBuffer);

  if (!mimeType) {
    throw new CustomError("INVALID_MIME_TYPE", "invalid mime type");
  }

  const slug = constructSlug(job.id ?? jobData.uuid);

  return {
    filePath: slug,
    imageFileBuffer,
    mimeType: mimeType.mime as MimeTypes,
  };
};

const uploadReleaseBackgroundProcessor = async (
  job: Job<UploadReleaseBackgroundJobData>,
) => {
  uploadLogger(
    "green",
    "observe",
    "info",
    "new job to upload release background",
  );
  job.updateProgress(10);

  const { releaseId, imageFilePath, userId, bearerEncrypted } = job.data;

  // Decrypt token for authorization
  const decryptedToken = decryptToken(bearerEncrypted);

  // Validate release ownership
  const release = await getReleaseInfo(releaseId, decryptedToken);

  if (!release) {
    throw new CustomError(RELEASE_NOT_FOUND, "Release not found");
  }

  if (release.creator_id !== userId) {
    throw new CustomError(
      UNAUTHORIZED,
      "User is not the creator of this release",
    );
  }

  job.updateProgress(30);

  const { mimeType, imageFileBuffer } = await prepareUpload(job);

  const fileFormat = getFileTypeFromMIME(mimeType);
  const fileName = `release_background${fileFormat}`;
  const s3FilePath = `prod/releases/${releaseId.toLowerCase()}/images/${fileName}`;

  const { cid } = await uploadFileToFilebase(
    imageFileBuffer,
    s3FilePath,
    mimeType,
  );

  const pictureURI = `ipfs://${cid}`;

  job.data.pictureURI = pictureURI;
  job.updateData(job.data);

  job.updateProgress(60);

  // save in db
  await updateReleaseBackground(releaseId, pictureURI, decryptedToken);

  await removeSavedJobFiles([imageFilePath]);

  job.updateProgress(100);
};

export const uploadReleaseBackgroundWorker =
  new Worker<UploadReleaseBackgroundJobData>(
    UPLOAD_RELEASE_BACKGROUND_QUEUE_NAME,
    uploadReleaseBackgroundProcessor,
    {
      connection: redisConnectionUpload,
    },
  );

export const uploadReleaseBackgroundWorkerEvents = initJobEvents(
  uploadReleaseBackgroundWorker,
  "upload-release-background",
);
