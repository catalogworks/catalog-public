import {
  GetObjectCommand,
  HeadObjectCommand,
  ObjectCannedACL,
  PutObjectCommand,
} from "@aws-sdk/client-s3";
import { filebaseClient } from "../../config/s3";
import { createWriteStream } from "fs";
import type { MimeTypes } from "../../types/mimeTypes";
import * as path from "path";
import { mkdir } from "fs/promises";
import { pipeline } from "stream/promises";
import { Readable } from "stream";

export const fetchObjectCID = async (bucketName: string, objectKey: string) => {
  const command = new HeadObjectCommand({
    Bucket: bucketName,
    Key: objectKey,
  });

  try {
    const res = await filebaseClient.send(command);
    const metadata = res.Metadata;
    if (!metadata) throw new Error("no metadata found");
    const cid = metadata.cid;
    if (!cid) throw new Error("no CID found");
    return cid;
  } catch (error) {
    console.error(error);
    throw new Error(
      `failed to fetch CID for object: ${
        error instanceof Error ? error.message : "Unknown error"
      }`,
    );
  }
};

/**
 * Uploads a file to Filebase bucket and returns the CID of the uploaded file
 * @param fileBuffer - Buffer of the file to be uploaded
 * @param filePath - Path to the file in the bucket
 * @param mimeType - MIME type of the file
 * @returns string - IPFS CID of the uploaded file
 */
export const uploadFileToFilebase = async (
  fileBuffer: Buffer,
  filePath: string,
  mimeType: MimeTypes,
): Promise<{ cid: string; s3Location: string }> => {
  try {
    const bucketParams = {
      Bucket: process.env.FILEBASE_BUCKET as string,
      Key: filePath,
      ContentType: mimeType,
      Body: fileBuffer,
      ACL: ObjectCannedACL.public_read,
    };

    const s3Options = {
      partSize: 10 * 1024 * 1024,
      queueSize: 1,
    };

    const command = new PutObjectCommand({
      Bucket: bucketParams.Bucket,
      Key: bucketParams.Key,
      Body: bucketParams.Body,
      ContentType: bucketParams.ContentType,
      ACL: bucketParams.ACL,
    });

    command.middlewareStack.add(
      (next, context) => async (args) => {
        const response = await next(args);
        if (!response.response) return response;
        // biome-ignore lint/suspicious/noExplicitAny: <explanation>
        const headers = (response.response as any).headers as Record<
          string,
          string
        >;
        // get CID from headers
        const cid = headers["x-amz-meta-cid"];
        return response;
      },
      {
        step: "finalizeRequest",
        name: "addCidToOutput",
        tags: ["CID", "METADATA"],
      },
    );

    const response = await filebaseClient.send(command);

    // fetch CID from object metadata
    const cid = await fetchObjectCID(bucketParams.Bucket, bucketParams.Key);

    // construct s3 location URL
    const location = `${process.env.FILEBASE_ENDPOINT}/${bucketParams.Bucket}/${bucketParams.Key}`;

    return {
      cid,
      s3Location: location,
    };
  } catch (error) {
    console.error(error);
    throw new Error(
      `failed to upload file to filebase: ${
        error instanceof Error ? error.message : "Unknown error"
      }`,
    );
  }
};

/**
 * Downloads a file from Filebase bucket and saves it to the specified filepath
 * @param bucketName - Name of the Filebase bucket
 * @param objectKey - Key/path of the object in the bucket
 * @param destinationPath - Local filepath where the file should be saved
 * @returns Promise<{ cid: string; savedPath: string }> - CID and the path where file was saved
 */
export const downloadFileFromFilebase = async (
  bucketName: string,
  objectKey: string,
  destinationPath: string,
): Promise<{ cid: string }> => {
  try {
    // Ensure the directory exists
    const dir = path.dirname(destinationPath);
    await mkdir(dir, { recursive: true });

    // Get the object from Filebase
    const getCommand = new GetObjectCommand({
      Bucket: bucketName,
      Key: objectKey,
    });

    const response = await filebaseClient.send(getCommand);

    if (!response.Body) {
      throw new Error("No body returned from S3");
    }

    // Convert the body to a readable stream
    const bodyStream = response.Body as Readable;

    // Create write stream
    const writeStream = createWriteStream(destinationPath);

    // Download the file
    await pipeline(bodyStream, writeStream);

    // Get the CID from metadata
    const cid = await fetchObjectCID(bucketName, objectKey);

    return {
      cid,
    };
  } catch (error) {
    console.error(error);
    throw new Error(
      `Failed to download file from Filebase: ${
        error instanceof Error ? error.message : "Unknown error"
      }`,
    );
  }
};
