// Utils
import { detectFileType } from "../../../lib/detectFileType";
import { uploadFileToFilebase } from "./filebase";

// Types
import type { MimeTypes } from "../../types/mimeTypes";

export const getFileTypeFromMIME = (mimeType: MimeTypes) => {
  const map = {
    "audio/mp3": ".mp3",
    "audio/wav": ".wav",
    "audio/x-pn-aiff": ".aif",
    "audio/x-rmf": ".aif",
    "sound/aiff": ".aif",
    "audio/x-aiff": ".aif",
    "audio/aiff": ".aif",
    "audio/x-wav": ".wav",
    "image/jpg": ".jpg",
    "image/jpeg": ".jpeg",
    "image/png": ".png",
    "image/gif": ".gif",
    "audio/mpeg": ".mp3",
    "audio/flac": ".flac",
    "audio/x-flac": ".flac",
    "audio/x-aifc": ".aif",
    "image/webp": ".webp",
    "image/avif": ".avif",
  };
  return map[mimeType];
};

export const constructFilePathForTrackPin = (
  userId: string,
  slug: string,
  fileTitle: string,
  mimeType: MimeTypes,
) => {
  const envPrefix = process.env.NODE_ENV === "production" ? "prod" : "dev";
  const fileType = getFileTypeFromMIME(mimeType);
  if (!fileType || fileType === undefined)
    throw new Error(
      `constuctFilePathForTrackPin - failed to get file type from input mime type: ${mimeType}`,
    );
  const fileName = `${fileTitle.trim().replace(/[\W_]+/g, "-")}${fileType}`;
  const filePath = `${envPrefix}/users/${userId}/songs/${slug}/${fileName}`;
  console.log("constructAudioFilePathForPin", { mimeType, filePath });
  return filePath;
};

interface PinServiceFileParams {
  userId: string;
  slug: string;
  title: string;
  uploadType: "audio" | "image";
  compressed?: boolean;
}

/**
 * Handles upload + pinning of a track file to S3 and IPFS
 * @param fileBuffer - Buffer of the file to be uploaded
 * @param pinParams - Parameters for pinning the file
 * @returns Object containing the filebase response
 */
export const pinTrackFileToIPFSServices = async (
  fileBuffer: Buffer,
  pinParams: PinServiceFileParams,
) => {
  try {
    const mimeType = await detectFileType(fileBuffer);
    if (!mimeType) throw new Error("failed to detect file type");
    const fileTitle = pinParams.compressed
      ? `${pinParams.title}-compressed`
      : pinParams.title;
    const filePath = constructFilePathForTrackPin(
      pinParams.userId,
      pinParams.slug,
      fileTitle,
      mimeType.mime as MimeTypes,
    );

    const fileBaseUploadCID = await uploadFileToFilebase(
      fileBuffer,
      filePath,
      mimeType.mime as MimeTypes,
    );

    return { filebaseResponse: fileBaseUploadCID };
  } catch (error) {
    console.error(error);
    throw error;
  }
};

/**
 * Handles upload + pinning of an image file to S3 and IPFS, used for profile pictures + playlist artwork
 * @param fileBuffer - Buffer of the file to be uploaded
 * @param incomingPath - Path to upload the file to
 * @returns Object containing the filebase response
 */
export const pinImageFileToIPFSServices = async (
  fileBuffer: Buffer,
  incomingPath: string,
) => {
  try {
    const mimeType = await detectFileType(fileBuffer);
    if (!mimeType) throw new Error("failed to detect file type");
    const filePath = incomingPath;

    const fileBaseUploadCID = await uploadFileToFilebase(
      fileBuffer,
      filePath,
      mimeType.mime as MimeTypes,
    );

    return { filebaseResponse: fileBaseUploadCID };
  } catch (error) {
    console.error(error);
    throw error;
  }
};
