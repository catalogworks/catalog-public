import { S3Client } from "@aws-sdk/client-s3";

export const filebaseClient = new S3Client({
  apiVersion: "2006-03-01",
  region: "us-east-1",
  forcePathStyle: true,
  credentials: {
    accessKeyId: process.env.FILEBASE_API_KEY as string,
    secretAccessKey: process.env.FILEBASE_SECRET_KEY as string,
  },
  endpoint: process.env.FILEBASE_ENDPOINT as string,
});
