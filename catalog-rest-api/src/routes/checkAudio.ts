import type Elysia from "elysia";
import { t } from "elysia";
import { detectSampleRateAndBitDepth } from "../../lib/detectFileType";
import { MAX_FILE_SIZE } from "../config/fileSize";
import { checkIfContentMinted } from "../queries/checkIfContentMinted";
import { checkIfContentUploaded } from "../queries/checkIfContentUploaded";
import type { FileChunksStore } from "../types/chunks";
import { authenticate } from "../utils/auth/auth";
import { sha256FromBuffer } from "../utils/files/hashUtils";
import { validateAudioFileType } from "../utils/files/validateFileType";

export const checkAudioRoute = (app: Elysia) =>
  app
    .post(
      "/checkAudio",
      async ({ body, set }) => {
        try {
          if (!body.audioFile) {
            set.status = 400;
            return {
              error: "audioFile is required",
            };
          }

          if (body.audioFile.size > MAX_FILE_SIZE) {
            set.status = 400;
            return {
              error: "audioFile is too large",
            };
          }

          // validate audio file
          const validationResult = validateAudioFileType(body.audioFile);
          if (!validationResult.isValid || !validationResult.mime) {
            set.status = 400;
            return {
              error: "invalid audio file mime type",
            };
          }

          const arrayBuffer = await body.audioFile.arrayBuffer();
          const buffer = Buffer.from(arrayBuffer);

          // get file details
          const audioDetailsResult = await detectSampleRateAndBitDepth(
            buffer,
            validationResult.mime,
          );

          if (audioDetailsResult) {
            if (audioDetailsResult.bitDepth <= 8) {
              set.status = 200;
              return {
                error: "invalid audio file bit depth, must be higher than 8",
              };
            }

            if (audioDetailsResult.sampleRate <= 16000) {
              set.status = 200;
              return {
                error:
                  "invalid audio file sample rate, must be higher than 16000",
              };
            }
          }

          const contentHash = sha256FromBuffer(buffer);
          console.log("contentHash", contentHash);

          const isMinted = await checkIfContentMinted(contentHash);

          if (isMinted) {
            set.status = 200;
            return {
              minted: true,
            };
          }

          const isUploaded = await checkIfContentUploaded(contentHash);

          if (isUploaded) {
            return {
              uploaded: true,
            };
          }

          return {
            uploaded: false,
            minted: false,
            contentHash,
          };
        } catch (error) {
          console.error(error);
          set.status = 500;
          return {
            error: "failed to check audio file",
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
        body: t.Object({
          audioFile: t.File({
            maxSize: MAX_FILE_SIZE,
            type: "audio",
          }),
        }),
        detail: {
          description: "check if an audio file is valid for upload",
          summary: "check audio file",
          responses: {
            200: {
              description: "The result of the audio file check",
              content: {
                "application/json": {
                  schema: t.Object({
                    uploaded: t.Optional(t.Boolean()),
                    minted: t.Optional(t.Boolean()),
                    contentHash: t.Optional(t.String()),
                  }),
                },
              },
            },
            400: {
              description: "The error message",
              content: {
                "application/json": {
                  schema: t.Object({
                    error: t.String(),
                  }),
                },
              },
            },
            401: {
              description:
                "Unauthorized, missing bearer token or user is not an artist",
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
    .state("fileChunkStoreCheckAudio", {} as FileChunksStore)
    .post(
      "/checkAudio/chunked",
      async ({ body, set, store }) => {
        try {
          const chunkIndex = Number.parseInt(body.chunkIndex);
          const totalChunks = Number.parseInt(body.totalChunks);
          const mimeType = body.mimeType;

          const fileChunkStore =
            store.fileChunkStoreCheckAudio as FileChunksStore;
          if (!fileChunkStore[body.fileName]) {
            fileChunkStore[body.fileName] = []; // Initialize as empty array
          }

          // biome-ignore lint/style/noNonNullAssertion: allowed
          const chunks = fileChunkStore[body.fileName]!;

          const chunkArrayBuffer = await body.chunk.arrayBuffer();
          const chunk = Buffer.from(chunkArrayBuffer);

          chunks[chunkIndex] = chunk;

          let isComplete = true;
          for (let i = 0; i < totalChunks; i++) {
            if (!chunks[i]) {
              isComplete = false;
              break;
            }
          }

          if (isComplete) {
            // biome-ignore lint/style/noNonNullAssertion: allowed
            const completeFile = Buffer.concat(fileChunkStore[body.fileName]!);

            const audioFileComplete = new File([completeFile], body.fileName, {
              type: mimeType,
            });

            if (audioFileComplete.size > MAX_FILE_SIZE) {
              set.status = 400;
              return {
                error: "audioFile is too large",
                isComplete: isComplete,
              };
            }
            console.log("audioFileComplete", audioFileComplete);
            const validationResult = validateAudioFileType(
              audioFileComplete as File,
            );

            if (!validationResult.isValid || !validationResult.mime) {
              set.status = 400;

              // clean up the chunks store
              delete fileChunkStore[body.fileName];
              return {
                error: "invalid audio file mime type",
                isComplete: isComplete,
              };
            }

            // get file details
            const audioDetailsResult = await detectSampleRateAndBitDepth(
              completeFile,
              validationResult.mime,
            );

            if (audioDetailsResult) {
              if (audioDetailsResult.bitDepth <= 8) {
                set.status = 200;

                // clean up the chunks store
                delete fileChunkStore[body.fileName];
                return {
                  error: "invalid audio file bit depth, must be higher than 8",
                  isComplete: isComplete,
                };
              }

              if (audioDetailsResult.sampleRate <= 16000) {
                set.status = 200;

                // clean up the chunks store
                delete fileChunkStore[body.fileName];
                return {
                  error:
                    "invalid audio file sample rate, must be higher than 16000",
                  isComplete: isComplete,
                };
              }
            }

            const contentHash = sha256FromBuffer(completeFile);
            console.log("contentHash", contentHash);

            const isMinted = await checkIfContentMinted(contentHash);

            if (isMinted) {
              set.status = 200;

              // clean up the chunks store
              delete fileChunkStore[body.fileName];
              return {
                minted: true,
                isComplete: true,
              };
            }

            const isUploaded = await checkIfContentUploaded(contentHash);

            if (isUploaded) {
              // clean up the chunks store
              delete fileChunkStore[body.fileName];
              return {
                uploaded: true,
                isComplete: true,
              };
            }

            // clean up the chunks store
            delete fileChunkStore[body.fileName];

            return {
              uploaded: false,
              minted: false,
              contentHash,
              isComplete: true,
            };
          }

          return {
            received: true,
            isComplete,
          };
        } catch (error) {
          console.error(error);
          set.status = 500;
          return {
            error: "failed to check audio file",
            isComplete: false,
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
        body: t.Object({
          chunk: t.File(),
          fileName: t.String(),
          chunkIndex: t.String(),
          totalChunks: t.String(),
          mimeType: t.String(),
        }),
        detail: {
          description: "check if an audio file is valid for upload, chunked",
          summary: "check audio file",
          responses: {
            200: {
              description: "The result of the audio file check",
              content: {
                "application/json": {
                  schema: t.Object({
                    uploaded: t.Optional(t.Boolean()),
                    minted: t.Optional(t.Boolean()),
                    contentHash: t.Optional(t.String()),
                  }),
                },
              },
            },
            400: {
              description: "The error message",
              content: {
                "application/json": {
                  schema: t.Object({
                    error: t.String(),
                  }),
                },
              },
            },
            401: {
              description:
                "Unauthorized, missing bearer token or user is not an artist",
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
