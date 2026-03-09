import type Elysia from "elysia";
import { GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { t } from "elysia";
import { filebaseClient } from "../config/s3";
import { authenticate } from "../utils/auth/auth";
import type { MimeTypes } from "../types/mimeTypes";

const presignedUrlBodySchema = t.Object({
  fileName: t.String({ minLength: 1 }),
  mimeType: t.Union([
    t.Literal("audio/mp3"),
    t.Literal("audio/wav"),
    t.Literal("audio/x-pn-aiff"),
    t.Literal("audio/x-rmf"),
    t.Literal("audio/aiff"),
    t.Literal("sound/aiff"),
    t.Literal("audio/aifc"),
    t.Literal("audio/x-wav"),
    t.Literal("audio/flac"),
    t.Literal("audio/x-flac"),
    t.Literal("image/jpg"),
    t.Literal("image/jpeg"),
    t.Literal("image/png"),
    t.Literal("image/gif"),
  ]),
  fileSize: t.Union([t.String(), t.Number({ minimum: 1 })]),
});

type PresignedUrlBody = {
  fileName: string;
  mimeType: MimeTypes;
  fileSize: number;
};

const transformFileSize = ({
  body,
}: { body: { fileSize: string | number } }) => {
  if (typeof body.fileSize === "string") {
    body.fileSize = Number.parseInt(body.fileSize);
  }
};

export const presignedUrlRoute = (app: Elysia) =>
  app
    .derive(() => ({
      user: {} as {
        id: string;
      },
    }))
    .post(
      "/presignedUrl",
      async ({ body, set, headers, user }) => {
        const authError = authenticate({
          headers,
          set,
          artistOrLabelCheck: true,
          user,
        });

        if (authError) {
          return {
            error: authError.error,
          };
        }

        try {
          const { fileName, mimeType, fileSize } = body as PresignedUrlBody;

          // Generate a unique key following the same pattern as uploadCRAudioWorker
          const timestamp = Date.now();
          const uniqueFileName = `${fileName}_${timestamp}`;
          const s3Key = `prod/users/${user.id.toLowerCase()}/lossless/${uniqueFileName}`;

          // Create presigned URL for upload
          const command = new PutObjectCommand({
            Bucket: process.env.FILEBASE_BUCKET as string,
            Key: s3Key,
            ContentType: mimeType,
            ContentLength: fileSize,
          });

          const presignedUrl = await getSignedUrl(filebaseClient, command, {
            expiresIn: 3600, // 1 hour
          });

          return {
            presignedUrl,
            key: s3Key,
            bucket: process.env.FILEBASE_BUCKET as string,
            expiresIn: 3600,
          };
        } catch (error) {
          console.error("Error generating presigned URL:", error);
          set.status = 500;
          return {
            error: "Failed to generate presigned URL",
          };
        }
      },
      {
        transform: transformFileSize,
        body: presignedUrlBodySchema,
        response: t.Object({
          presignedUrl: t.Optional(t.String()),
          key: t.Optional(t.String()),
          bucket: t.Optional(t.String()),
          expiresIn: t.Optional(t.Number()),
          error: t.Optional(t.String()),
        }),
        detail: {
          summary: "Generate presigned URL for file upload",
          description:
            "Generate a presigned URL for uploading files to Filebase S3",
        },
      },
    );
