import type Elysia from "elysia";
import { t } from "elysia";
import type { Static } from "elysia";
import { MAX_FILE_SIZE } from "../config/fileSize";
import { uploadQueue } from "../config/queue";
import { checkIfUserIsArtist } from "../queries/checkIfUserIsArtist";
import type { FileChunksStore } from "../types/chunks";
import { authenticate } from "../utils/auth/auth";
import { encryptString } from "../utils/auth/encryption";
import {
  saveUploadJobFiles,
  type UploadRequestFiles,
} from "../utils/files/fileUtils";
import { checkIfJobExists } from "../utils/jobs/jobData";
import type { UploadTrackJobData } from "../workers/uploadTrackWorker";
import { generateJobId } from "../utils/jobs/jobId";

export const uploadTrackRoute = (app: Elysia) =>
  app
    .post(
      "/uploadTrack",
      async ({ body, set, headers, request }) => {
        try {
          if (!headers.authorization) {
            set.status = 401;
            return {
              error: "Unauthorized, missing bearer token",
            };
          }
          if (!body.audioFile) {
            set.status = 400;
            return {
              error: "audioFile is required",
            };
          }

          if (!body.imageFile) {
            set.status = 400;
            return {
              error: "imageFile is required",
            };
          }

          const userCheck = await checkIfUserIsArtist(body.userId);
          if (
            (userCheck.users_by_pk &&
              userCheck.users_by_pk.isArtist === false) ||
            !userCheck.users_by_pk
          ) {
            set.status = "Unauthorized";
            return {
              error: "User is not an artist",
            };
          }

          const jobId = generateJobId(body, body.userId);

          // check that job id is unique and files not already uploaded

          const validNewJob = await checkIfJobExists("LegacyUpload", jobId);
          if (!validNewJob) {
            set.status = 400;
            return {
              error: "Job already exists",
              jobId: jobId,
            };
          }

          const jobData: UploadTrackJobData = await buildTrackUploadJobData(
            jobId,
            headers.authorization,
            body,
            {
              audioFile: body.audioFile,
              imageFile: body.imageFile,
            },
          );

          // submit job to queue

          const res = await uploadQueue.add("uploadTrack", jobData, {
            jobId: jobId,
          });

          return {
            jobId: res.id,
          };
        } catch (error) {
          console.error(error);
          set.status = 500;
          return {
            error: error,
          };
        }
      },
      {
        beforeHandle({ headers, set }) {
          return authenticate({
            headers: headers,
            set: set,
            artistOrLabelCheck: true,
          });
        },
        body: uploadTrackBodySchema,
        response: {
          200: t.Object({
            jobId: t.String(),
          }),
          400: t.Object({
            jobId: t.Optional(t.String()),
            error: t.String(),
          }),
          401: t.Object({
            error: t.String(),
          }),
          500: t.Object({
            error: t.String(),
          }),
        },
        detail: {
          summary: "submit a new track for upload",
          description:
            "submit a new track for upload, creates upload job and submits to queue",
          responses: {
            200: {
              description: "The id of the upload job",
              content: {
                "application/json": {
                  schema: t.Object({
                    jobId: t.String(),
                  }),
                },
              },
            },
            400: {
              description: "Bad request",
              content: {
                "application/json": {
                  schema: t.Object({
                    jobId: t.Optional(t.String()),
                    error: t.String(),
                  }),
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: t.Object({
                    error: t.String(),
                  }),
                },
              },
            },
            500: {
              description: "Internal server error",
              content: {
                "application/json": {
                  schema: t.Object({
                    error: t.String(),
                  }),
                },
              },
            },
          },
        },
      },
    )
    .state("fileChunkStoreUploadTrack", {} as FileChunksStore)
    .post(
      "/uploadTrack/chunked/",
      async ({ body, set, headers, request, store }) => {
        try {
          if (!headers.authorization) {
            set.status = 401;
            return {
              error: "Unauthorized, missing bearer token",
            };
          }

          const audioFileChunkIndex = Number.parseInt(body.audioFileChunkIndex);
          const audioFileTotalChunks = Number.parseInt(
            body.audioFileTotalChunks,
          );
          const audioFileMimetype = body.audioFileMimeType;
          const imageFileChunkIndex = Number.parseInt(body.imageFileChunkIndex);
          const imageFileTotalChunks = Number.parseInt(
            body.imageFileTotalChunks,
          );
          const imageFileMimetype = body.imageFileMimeType;

          const fileChunkStore =
            store.fileChunkStoreUploadTrack as FileChunksStore;

          if (!fileChunkStore[body.audioFileName]) {
            fileChunkStore[body.audioFileName] = [];
          }

          if (!fileChunkStore[body.imageFileName]) {
            fileChunkStore[body.imageFileName] = [];
          }

          // biome-ignore lint/style/noNonNullAssertion: allowed
          const audioChunks = fileChunkStore[body.audioFileName]!;
          // biome-ignore lint/style/noNonNullAssertion: allowed
          const imageChunks = fileChunkStore[body.imageFileName]!;

          const audioChunkArrayBuffer = await body.audioFileChunk.arrayBuffer();
          const audioChunk = Buffer.from(audioChunkArrayBuffer);

          const imageChunkArrayBuffer = await body.imageFileChunk.arrayBuffer();
          const imageChunk = Buffer.from(imageChunkArrayBuffer);

          audioChunks[audioFileChunkIndex] = audioChunk;
          imageChunks[imageFileChunkIndex] = imageChunk;

          let audioFileComplete = true;
          let imageFileComplete = true;

          for (let i = 0; i < audioFileTotalChunks; i++) {
            if (!audioChunks[i]) {
              audioFileComplete = false;
              break;
            }
          }

          for (let i = 0; i < imageFileTotalChunks; i++) {
            if (!imageChunks[i]) {
              imageFileComplete = false;
              break;
            }
          }

          if (audioFileComplete && imageFileComplete) {
            const userCheck = await checkIfUserIsArtist(body.userId);
            if (
              (userCheck.users_by_pk &&
                userCheck.users_by_pk.isArtist === false) ||
              !userCheck.users_by_pk
            ) {
              set.status = "Unauthorized";

              // clear the file chunks from the store
              delete fileChunkStore[body.audioFileName];
              delete fileChunkStore[body.imageFileName];
              return {
                error: "User is not an artist",
                audioFileComplete,
                imageFileComplete,
              };
            }

            const jobId = generateJobId(body);
            console.log("jobId", jobId);

            const validNewJob = await checkIfJobExists("LegacyUpload", jobId);
            if (!validNewJob) {
              set.status = 400;

              // clear the file chunks from the store
              delete fileChunkStore[body.audioFileName];
              delete fileChunkStore[body.imageFileName];
              return {
                error: "Job already exists",
                jobId: jobId,
                audioFileComplete,
                imageFileComplete,
              };
            }

            const completeAudioBuffer = Buffer.concat(
              // biome-ignore lint/style/noNonNullAssertion: allowed
              fileChunkStore[body.audioFileName]!,
            );
            const completeImageBuffer = Buffer.concat(
              // biome-ignore lint/style/noNonNullAssertion: allowed
              fileChunkStore[body.imageFileName]!,
            );

            const audioFile = new File([completeAudioBuffer], "audioFile", {
              type: audioFileMimetype,
            }) as File;
            const imageFile = new File([completeImageBuffer], "imageFile", {
              type: imageFileMimetype,
            }) as File;

            const jobData: UploadTrackJobData = await buildTrackUploadJobData(
              jobId,
              headers.authorization,
              body,
              {
                audioFile,
                imageFile,
              },
            );

            // submit job to queue
            const res = await uploadQueue.add("uploadTrack", jobData, {
              jobId: jobId,
            });

            // clear the file chunks from the store
            delete fileChunkStore[body.audioFileName];
            delete fileChunkStore[body.imageFileName];

            return {
              jobId: res.id,
              audioFileComplete,
              imageFileComplete,
            };
          }

          return {
            received: true,
            audioFileComplete,
            imageFileComplete,
          };
        } catch (error) {
          console.error(error);
          set.status = 500;
          return {
            error: error,
          };
        }
      },
      {
        beforeHandle({ headers, set }) {
          return authenticate({
            headers: headers,
            set: set,
            artistOrLabelCheck: true,
          });
        },
        body: uploadTrackChunksBodySchema,
        response: {
          200: t.Object({
            jobId: t.Optional(t.String()),
            audioFileComplete: t.Boolean(),
            imageFileComplete: t.Boolean(),
            received: t.Optional(t.Boolean()),
          }),
          400: t.Object({
            jobId: t.Optional(t.String()),
            error: t.String(),
          }),
          401: t.Object({
            error: t.String(),
          }),
          500: t.Object({
            error: t.String(),
          }),
        },
        detail: {
          summary: "submit a new track for upload, chunked file upload",
          description:
            "submit a new track for upload, creates upload job and submits to queue",
          responses: {
            200: {
              description: "The id of the upload job",
              content: {
                "application/json": {
                  schema: t.Object({
                    jobId: t.String(),
                  }),
                },
              },
            },
            400: {
              description: "Bad request",
              content: {
                "application/json": {
                  schema: t.Object({
                    jobId: t.Optional(t.String()),
                    error: t.String(),
                  }),
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: t.Object({
                    error: t.String(),
                  }),
                },
              },
            },
            500: {
              description: "Internal server error",
              content: {
                "application/json": {
                  schema: t.Object({
                    error: t.String(),
                  }),
                },
              },
            },
          },
        },
      },
    );

const uploadTrackBodySchema = t.Object({
  title: t.String(),
  description: t.String(),
  artistFee: t.Union([t.String(), t.Number()]),
  royaltyPayoutAddress: t.String(),
  userId: t.String(),
  chainId: t.Optional(t.Union([t.String(), t.Number()])),
  projectTitle: t.String(),
  projectNotes: t.String(),
  trackNumber: t.Union([t.String(), t.Number()]),
  tags: t.Optional(t.Union([t.Array(t.String()), t.String()])),
  optOutOfCosigns: t.Union([t.String(), t.Boolean()]),
  audioFile: t.File({
    maxSize: MAX_FILE_SIZE,
    type: "audio",
  }),
  imageFile: t.File({
    maxSize: MAX_FILE_SIZE,
    type: "image",
  }),
});

export type UploadTrackBody = Static<typeof uploadTrackBodySchema>;

const uploadTrackChunksBodySchema = t.Object({
  title: t.String(),
  description: t.String(),
  artistFee: t.Union([t.String(), t.Number()]),
  royaltyPayoutAddress: t.String(),
  userId: t.String(),
  chainId: t.Optional(t.Union([t.String(), t.Number()])),
  projectTitle: t.String(),
  projectNotes: t.String(),
  trackNumber: t.Union([t.String(), t.Number()]),
  tags: t.Optional(t.Union([t.Array(t.String()), t.String()])),
  optOutOfCosigns: t.Union([t.String(), t.Boolean()]),
  audioFileChunk: t.File(),
  audioFileName: t.String(),
  audioFileChunkIndex: t.String(),
  audioFileTotalChunks: t.String(),
  audioFileMimeType: t.String(),
  imageFileChunk: t.File(),
  imageFileName: t.String(),
  imageFileChunkIndex: t.String(),
  imageFileTotalChunks: t.String(),
  imageFileMimeType: t.String(),
});

export type UploadTrackChunksBody = Static<typeof uploadTrackChunksBodySchema>;

const buildTrackUploadJobData = async (
  jobId: string,
  authorization: string,
  body: UploadTrackBody | UploadTrackChunksBody,
  files: UploadRequestFiles,
): Promise<UploadTrackJobData> => {
  const paths = await saveUploadJobFiles(jobId, files);
  const bearerToken = authorization.split(" ")[1];
  const encryptedToken = encryptString(bearerToken);

  return {
    title: body.title,
    description: body.description,
    artistFee: body.artistFee,
    royaltyPayoutAddress: body.royaltyPayoutAddress,
    userId: body.userId,
    projectTitle: body.projectTitle,
    projectNotes: body.projectNotes,
    trackNumber: body.trackNumber,
    tags: body.tags ? (Array.isArray(body.tags) ? body.tags : [body.tags]) : [],
    optOutOfCosigns: body.optOutOfCosigns === "true",
    audioFilePath: paths.audioFilePath as string,
    imageFilePath: paths.imageFilePath as string,
    bearerEncrypted: encryptedToken,
  };
};
