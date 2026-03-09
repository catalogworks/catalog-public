// Actions
import { updateUserProfilePicture } from "../mutations/updateUserProfilePicture";

// constants
import { UPLOAD_PROFILE_PICTURE_QUEUE_NAME } from "../config/queue";
import { publicPath, removeSavedJobFiles } from "../utils/files/fileUtils";

// Types
import { type Job, Worker } from "bullmq";
import type { MimeTypes } from "../types/mimeTypes";
import type { UploadProfilePictureJobData } from "../types/validation/uploadProfilePicture";
import { CustomError } from "../utils/jobs/jobErrors";

// Utils
import { detectFileType } from "../../lib/detectFileType";
import { redisConnectionUpload } from "../config/redis";
import { compressImage } from "../utils/files/compression";
import { decryptToken } from "../utils/auth/encryption";
import { uploadFileToFilebase } from "../utils/upload/filebase";
import { initJobEvents } from "../utils/jobs/jobEvents";
import { createScopedClog } from "../utils/logging";
import { constructSlug } from "../utils/slug/slug";
import { getFileTypeFromMIME } from "../utils/upload/ipfs";

const uploadLogger = createScopedClog("[upload-profile-picture]");

const prepareUpload = async (job: Job<UploadProfilePictureJobData>) => {
  const jobData = job.data;

  const imageFile = Bun.file(`${publicPath}/${jobData.imageFilePath}`);
  const imageFileArrBuff = await imageFile.arrayBuffer();
  const imageFileBuffer = Buffer.from(imageFileArrBuff);

  const compressedImageFileBufferResult = await compressImage(imageFileBuffer);
  const compressedImageBuffer = compressedImageFileBufferResult.buffer;

  const mimeType = await detectFileType(compressedImageBuffer);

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

const uploadProfilePictureProcessor = async (
  job: Job<UploadProfilePictureJobData>,
) => {
  uploadLogger("green", "observe", "info", "new job to upload profile picture");
  job.updateProgress(10);

  const { mimeType, imageFileBuffer } = await prepareUpload(job);

  const fileFormat = getFileTypeFromMIME(mimeType);
  const fileName = `profile_picture${fileFormat}`;

  const { invitedUserId, imageFilePath, userId, bearerEncrypted } = job.data;
  const uploadUserId = invitedUserId ?? userId;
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
    // otherwise, we update the db with the new profile picture
    job.updateProgress(60);

    const decryptedToken = decryptToken(bearerEncrypted);

    // save in db
    await updateUserProfilePicture(userId, pictureURI, decryptedToken);

    await removeSavedJobFiles([imageFilePath]);

    job.updateProgress(100);
  }
};

export const uploadProfilePictureWorker = new Worker(
  UPLOAD_PROFILE_PICTURE_QUEUE_NAME,
  uploadProfilePictureProcessor,
  { connection: redisConnectionUpload },
);

export const uploadProfilePictureWorkerEvents = initJobEvents(
  uploadProfilePictureWorker,
  "upload-profile-picture",
);
