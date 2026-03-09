// API specifc exported handlers for uploading to Filebase

import filebaseStorage from "@catalogworks/filebase-storage-js";

const FILEBASE_BUCKET = process.env.FILEBASE_BUCKET;

export const uploadFileAPI = async (
  fileBuffer: any,
  filePath: any,
  contentType = undefined,
) => {
  const params = {
    apiKey: `${process.env.FILEBASE_API_KEY}`,
    apiSecret: `${process.env.FILEBASE_API_SECRET}`,
    key: filePath,
    data: fileBuffer,
    bucket: FILEBASE_BUCKET,
    contentType: contentType ? undefined : contentType,
  };

  try {
    const uploadedFile = await filebaseStorage.upload(params);
    return uploadedFile;
  } catch (err) {
    console.error(err);
    throw err;
  }
};
