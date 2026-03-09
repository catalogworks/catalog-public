import { readdir, unlink } from "node:fs/promises";
import path from "node:path";
import {
  FAILED_TO_SAVE_FILES,
  INVALID_AUDIO_FILE_TYPE,
  INVALID_IMAGE_FILE_TYPE,
} from "../../constants/jobErrors";
import { CustomError } from "../jobs/jobErrors";

export const publicPath = process.env.RAILWAY_VOLUME_MOUNT_PATH
  ? process.env.RAILWAY_VOLUME_MOUNT_PATH
  : path.resolve(import.meta.dir, "../../tmp/");

export const getAudioFileExtension = (audioFile: File) => {
  const fileType = audioFile.type;
  if (fileType === "audio/wav" || fileType === "audio/x-wav") return "wav";
  if (fileType === "audio/flac" || fileType === "audio/x-flac") return "flac";
  if (fileType === "audio/x-aiff" || fileType === "audio/aiff") return "aiff";
  if (fileType === "audio/x-aifc" || fileType === "audio/aifc") return "aifc";
  throw new CustomError(
    INVALID_AUDIO_FILE_TYPE,
    `Invalid audio file type: ${fileType}`,
  );
};

export const getImageFileExtension = (imageFile: File) => {
  const fileType = imageFile.type;
  if (fileType === "image/jpeg") return "jpeg";
  if (fileType === "image/jpg") return "jpg";
  if (fileType === "image/png") return "png";
  throw new CustomError(
    INVALID_IMAGE_FILE_TYPE,
    `Invalid image file type: ${fileType}`,
  );
};

export const getImageFileExtensionForProfileHeader = (imageFile: File) => {
  const fileType = imageFile.type;
  if (fileType === "image/jpeg") return "jpeg";
  if (fileType === "image/jpg") return "jpg";
  if (fileType === "image/png") return "png";
  if (fileType === "image/gif") return "gif";
  if (fileType === "image/webp") return "webp";
  if (fileType === "image/avif") return "avif";
  throw new CustomError(
    INVALID_IMAGE_FILE_TYPE,
    `Invalid image file type: ${fileType}`,
  );
};

export interface UploadRequestFiles {
  audioFile?: File;
  imageFile?: File;
}

export const saveUploadJobFiles = async (
  jobId: string,
  files: UploadRequestFiles,
  imageUploadType: "profileHeader" | "releaseBackground" | null = null,
) => {
  const { audioFile, imageFile } = files;
  let audioFilePath: string | undefined;
  let imageFilePath: string | undefined;

  try {
    if (imageFile) {
      const imageFileExtension =
        imageUploadType === "profileHeader" ||
        imageUploadType === "releaseBackground"
          ? getImageFileExtensionForProfileHeader(imageFile)
          : getImageFileExtension(imageFile);
      imageFilePath = `${jobId}-imageFile.${imageFileExtension}`;
      await writeFileToDisk(`${publicPath}/${imageFilePath}`, imageFile);
    }

    if (audioFile) {
      const audioFileExtension = getAudioFileExtension(audioFile);
      audioFilePath = `${jobId}-audioFile.${audioFileExtension}`;
      await writeFileToDisk(`${publicPath}/${audioFilePath}`, audioFile);
    }

    return { audioFilePath, imageFilePath };
  } catch (error) {
    // Cleanup on failure
    if (imageFilePath)
      await unlink(`${publicPath}/${imageFilePath}`).catch(() => {});
    if (audioFilePath)
      await unlink(`${publicPath}/${audioFilePath}`).catch(() => {});
    if (error instanceof CustomError) throw error;
    throw new CustomError(
      FAILED_TO_SAVE_FILES,
      `Failed to save upload job files: ${
        error instanceof Error ? error.message : "Unknown error"
      }`,
    );
  }
};

export const writeFileToDisk = async (
  filePath: string,
  file: File,
): Promise<void> => {
  try {
    // Attempt streaming write with Bun's native support
    await Bun.write(filePath, new Response(file.stream()));
    console.log(`File ${filePath} successfully written to disk via stream`);
  } catch (streamError) {
    console.warn(`Streaming failed for ${filePath}:`, streamError);
    // Attempt cleanup of partial file
    await unlink(filePath).catch(() => {});
    // Fallback to non-streaming buffer-based writing
    try {
      // Use the File object's native arrayBuffer() method to read into memory
      const arrayBuffer = await file.arrayBuffer();
      // Write the ArrayBuffer directly to disk using Bun's native API
      await Bun.write(filePath, arrayBuffer);
      console.log(`File ${filePath} successfully written via buffer fallback`);
    } catch (bufferError) {
      throw new Error(`Failed to write file ${filePath}`);
    }
  }
};

// note: used only by legacy uploadTrackWorker (should be deleted)
export const saveBufferToFile = async (buffer: Buffer, filePath: string) => {
  try {
    await Bun.write(filePath, buffer);
  } catch (error) {
    throw new Error(
      `Failed to save buffer to file: ${
        error instanceof Error ? error.message : "Unknown error"
      }`,
    );
  }
};

export const removeSavedJobFiles = async (filePaths: string[]) => {
  try {
    for (const filePath of filePaths) {
      const fullPath = `${publicPath}/${filePath}`;
      await unlink(fullPath);
    }
  } catch (error) {
    throw new Error(
      `Failed to remove saved job files: ${
        error instanceof Error ? error.message : "Unknown error"
      }`,
    );
  }
};

export const getFilesInTmpPath = async () => {
  try {
    const files = await readdir(publicPath);
    return files;
  } catch (error) {
    throw new Error(
      `Failed to get files in tmp path: ${
        error instanceof Error ? error.message : "Unknown error"
      }`,
    );
  }
};

export const removeFileFromTmpPath = async (fileName: string) => {
  try {
    await unlink(`${publicPath}/${fileName}`);
  } catch (error) {
    throw new Error(
      `Failed to remove file from tmp path: ${
        error instanceof Error ? error.message : "Unknown error"
      }`,
    );
  }
};
