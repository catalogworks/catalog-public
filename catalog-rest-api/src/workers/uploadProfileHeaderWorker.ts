// Actions
// action for updating profile header

// Constants
import { UPLOAD_PROFILE_HEADER_QUEUE_NAME } from "../config/queue";
import { publicPath, removeSavedJobFiles } from "../utils/files/fileUtils";

// Types
import { type Job, Worker } from "bullmq";
import type { MimeTypes } from "../types/mimeTypes";
import type { UploadProfileHeaderJobData } from "../types/validation/uploadProfileHeader";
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
import { updateUserProfileHeader } from "../mutations/updateUserProfileHeader";

const uploadLogger = createScopedClog("[upload-profile-header]");

const prepareUpload = async (job: Job<UploadProfileHeaderJobData>) => {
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

const uploadProfileHeaderProcessor = async (
  job: Job<UploadProfileHeaderJobData>,
) => {
  uploadLogger("green", "observe", "info", "new job to upload profile header");
  job.updateProgress(10);

  const { invitedUserId, imageFilePath, userId, bearerEncrypted } = job.data;
  const { mimeType, imageFileBuffer } = await prepareUpload(job);

  const uploadUserId = invitedUserId ?? userId;

  const fileFormat = getFileTypeFromMIME(mimeType);
  const fileName = `profile_header${fileFormat}`;
  const s3FilePath = `prod/users/${uploadUserId.toLowerCase()}/images/${fileName}`;

  const { cid } = await uploadFileToFilebase(
    imageFileBuffer,
    s3FilePath,
    mimeType,
  );

  const pictureURI = `ipfs://${cid}`;

  job.data.pictureURI = pictureURI;
  job.updateData(job.data);

  if (invitedUserId) {
    // we skip updating the db, as the user has not been officially created yet
    await removeSavedJobFiles([imageFilePath]);
    job.updateProgress(100);
  } else {
    job.updateProgress(60);

    const decryptedToken = decryptToken(bearerEncrypted);

    // save in db
    await updateUserProfileHeader(userId, pictureURI, decryptedToken);

    await removeSavedJobFiles([imageFilePath]);

    job.updateProgress(100);
  }
};

export const uploadProfileHeaderWorker = new Worker<UploadProfileHeaderJobData>(
  UPLOAD_PROFILE_HEADER_QUEUE_NAME,
  uploadProfileHeaderProcessor,
  {
    connection: redisConnectionUpload,
  },
);

export const uploadProfileHeaderWorkerEvents = initJobEvents(
  uploadProfileHeaderWorker,
  "upload-profile-header",
);
