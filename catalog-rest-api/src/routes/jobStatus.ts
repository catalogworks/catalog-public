import type Elysia from "elysia";
import { t } from "elysia";
import {
  getJobProgressById,
  getJobProgressStreamById,
  getJobStatusById,
} from "../utils/jobs/jobProgress";
import type { JobType } from "../utils/jobs/jobData";
import { AsyncEventIterator } from "../utils/lib/AsyncEventIterator";

export const jobStatus = (app: Elysia) =>
  app
    .get(
      "/uploadJobStatus/:id",
      async ({ query, params, set }) => {
        try {
          const id = params.id;
          if (!id) {
            set.status = "Bad Request";
            return "invalid request";
          }
          const type: JobType = (query.type as JobType) || "LegacyUpload";
          const result = await getJobStatusById(type, id.toString());
          return result;
        } catch (error) {
          console.error(error);
          set.status = 500;
          return {
            error: `failed to get job status for job ${params.id}: ${error}`,
          };
        }
      },
      {
        params: t.Object(
          {
            id: t.String(),
          },
          {
            description: "The id of the job to query",
          },
        ),
        query: t.Object(
          {
            type: t.Optional(t.String()),
          },
          {
            description:
              "The type of the job to query (defaults to LegacyUpload)",
          },
        ),
        response: {
          200: t.String(),
          400: t.String(),
          500: t.Object({
            error: t.String(),
          }),
        },
        detail: {
          summary: "Get the status of an upload-related job",
        },
      },
    )
    .get(
      "/uploadJobProgress/:id",
      async ({ query, params, set }) => {
        try {
          const id = params.id;
          if (!id) {
            set.status = "Bad Request";
            return "invalid request";
          }
          const type = (query.type as JobType) || "LegacyUpload";
          const result = await getJobProgressById(
            type as JobType,
            id.toString(),
          );
          return result;
        } catch (error) {
          console.error(error);
          set.status = 500;
          return {
            error: `failed to get job progress for job ${params.id}: ${error}`,
          };
        }
      },
      {
        params: t.Object(
          {
            id: t.String(),
          },
          {
            description: "The id of the job to query",
          },
        ),
        query: t.Object(
          {
            type: t.Optional(t.String()),
          },
          {
            description:
              "The type of the job to query (defaults to LegacyUpload)",
          },
        ),
        response: {
          200: t.Union([t.String(), t.Any()]),
          400: t.String(),
          500: t.Object({
            error: t.String(),
          }),
        },
        detail: {
          summary: "Get the progress of an upload job",
        },
      },
    )
    .get(
      "/uploadJobProgressStream/:id",
      async function* ({ query, params }) {
        let keepalive: Timer | null = null;
        try {
          const id = params.id;
          if (!id) {
            yield JSON.stringify({ error: "invalid request" });
            return;
          }

          const type = (query.type as JobType) || "LegacyUpload";
          const decodedId = decodeURIComponent(id);
          const sanitizedId = decodedId.toString().replace(/%20/g, " ");

          const initialStatus = await getJobStatusById(
            type,
            sanitizedId.toString(),
          );
          if (initialStatus === "completed") {
            yield JSON.stringify({ status: "completed" });
            return;
          }

          const currentProgress = await getJobProgressById(
            type as JobType,
            sanitizedId.toString(),
          );
          yield JSON.stringify({ progress: currentProgress });

          const emitter = getJobProgressStreamById(
            type,
            sanitizedId.toString(),
          );

          const iterator = new AsyncEventIterator();
          keepalive = setInterval(() => {
            iterator.push(JSON.stringify({ keepalive: true }));
          }, 1000);

          emitter.on("progress", (data) => {
            if (data === 100) {
              iterator.push(
                JSON.stringify({ progress: data, status: "completed" }),
              );
              emitter.emit("close");
              keepalive && clearInterval(keepalive);
            } else {
              iterator.push(JSON.stringify({ progress: data }));
            }
          });

          emitter.on("error", (data) => {
            keepalive && clearInterval(keepalive);
            iterator.push(JSON.stringify({ error: data.errorCode }));
          });

          emitter.on("close", () => {
            keepalive && clearInterval(keepalive);
            iterator.finish();
          });

          // Use for-await loop to yield values from the iterator
          for await (const value of iterator) {
            yield `${value}\n`;
          }
        } catch (e) {
          yield JSON.stringify({ error: "failed to get job progress stream" });
        } finally {
          keepalive && clearTimeout(keepalive);
        }
      },
      {
        params: t.Object(
          {
            id: t.String(),
          },
          {
            description: "The id and type of the job to query",
          },
        ),
        query: t.Object(
          {
            type: t.Optional(t.String()),
          },
          {
            description:
              "The type of the job to query (defaults to LegacyUpload)",
          },
        ),
        detail: {
          summary: "Streams the progress of an upload job",
          responses: {
            200: {
              description: "The stream of progress events",
              content: {
                "text/event-stream": {
                  schema: {
                    type: "object",
                    properties: {
                      jobId: { type: "string" },
                      progress: { type: "number" },
                    },
                  },
                },
              },
            },
          },
        },
      },
    );
