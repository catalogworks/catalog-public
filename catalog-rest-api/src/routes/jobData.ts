import type Elysia from "elysia";
import { t } from "elysia";
import { DeployCRContractJobDataSchema } from "../types/validation/deployCRContract";
import {
  UploadAudioJobDataSchema,
  UploadReleaseJobDataSchema,
  UploadArtworkJobDataSchema,
  UploadTrackJobDataSchema,
} from "../types/validation/uploadJobData";
import { SetupCRAlbumJobDataSchema } from "../types/validation/setupCRAlbum";
import { UploadProfilePictureJobDataSchema } from "../types/validation/uploadProfilePicture";
import { authenticate } from "../utils/auth/auth";
import {
  getActiveJobsForUserId,
  getActiveOrPendingJobsForUserId,
  getJobDataById,
  getJobsByUserId,
  type JobType,
} from "../utils/jobs/jobData";
import { getUserIdFromUploadJobId } from "../utils/jobs/jobId";
import { UploadReleaseBackgroundJobDataSchema } from "../types/validation/uploadReleaseBackground";

export const jobData = (app: Elysia) =>
  app
    .derive(() => ({
      user: {} as {
        id: string;
      },
    }))
    .guard(
      {
        beforeHandle({ headers, set, user }) {
          return authenticate({
            headers: headers,
            set: set,
            adminOnly: false,
            user: user,
          });
        },
      },
      (app) =>
        app
          .get(
            "/uploadJobData/:id",
            async ({ request, query, params, user, set }) => {
              try {
                const id = params.id;
                if (!id) {
                  set.status = "Bad Request";
                  return "invalid request: missing URL param id";
                }

                const type = (query.type as JobType) || "LegacyUpload";
                const jobUserId = getUserIdFromUploadJobId(id.toString());
                if (jobUserId !== user.id) {
                  set.status = 401;
                  return {
                    error: "Unauthorized",
                  };
                }
                const result = await getJobDataById(type, id.toString());
                return result;
              } catch (error) {
                console.error(error);
                set.status = 500;
                return {
                  error: `failed to get job data for job ${params.id}: ${error}`,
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
                  description: "The type of the job to query",
                },
              ),
              response: {
                200: t.Union([
                  UploadTrackJobDataSchema,
                  UploadAudioJobDataSchema,
                  UploadArtworkJobDataSchema,
                  UploadReleaseJobDataSchema,
                  UploadProfilePictureJobDataSchema,
                  UploadReleaseBackgroundJobDataSchema,
                  DeployCRContractJobDataSchema,
                  SetupCRAlbumJobDataSchema,
                ]),
                400: t.String(),
                401: t.Object({
                  error: t.String(),
                }),
              },
              detail: {
                summary: "Get the data of an upload job",
              },
            },
          )
          .get(
            "/uploadJobsForUser/:id",
            async ({ request, query, params, user, set }) => {
              try {
                const id = params.id;
                if (!id) {
                  set.status = "Bad Request";
                  return "invalid request";
                }
                const type = (query.type as JobType) || "LegacyUpload";
                const jobUserId = getUserIdFromUploadJobId(id.toString());
                if (jobUserId !== user.id) {
                  set.status = 401;
                  return {
                    error: "Unauthorized",
                  };
                }
                const result = await getJobsByUserId(
                  type,
                  id.toString().toLowerCase(),
                );

                return result;
              } catch (error) {
                console.error(error);
                set.status = 500;
                return {
                  error: `failed to get jobs for user ${params.id}: ${error}`,
                };
              }
            },
            {
              params: t.Object(
                {
                  id: t.String(),
                },
                {
                  description: "The userid for the jobs to query",
                },
              ),
              query: t.Object(
                {
                  type: t.Optional(t.String()),
                },
                {
                  description:
                    "The type for the jobs to query (defaults to LegacyUpload)",
                },
              ),
              response: {
                400: t.String(),
                401: t.Object({
                  error: t.String(),
                }),
              },
              detail: {
                summary: "Get the data of an upload job",
              },
            },
          )
          .get(
            "/uploadJobsForUser/active/:id",
            async ({ request, query, params, user, set }) => {
              try {
                const id = params.id;
                if (!id) {
                  set.status = "Bad Request";
                  return "invalid request";
                }
                const type = (query.type as JobType) || "LegacyUpload";
                const jobUserId = getUserIdFromUploadJobId(id.toString());
                if (jobUserId !== user.id) {
                  set.status = 401;
                  return {
                    error: "Unauthorized",
                  };
                }
                const result = await getActiveJobsForUserId(
                  type,
                  id.toString().toLowerCase(),
                );

                return result;
              } catch (error) {
                console.error(error);
                set.status = 500;
                return {
                  error: `failed to get active jobs for user ${params.id}: ${error}`,
                };
              }
            },
            {
              params: t.Object(
                {
                  id: t.String(),
                },
                {
                  description: "The userid for the jobs to query",
                },
              ),
              query: t.Object(
                {
                  type: t.Optional(t.String()),
                },
                {
                  description:
                    "The type for the jobs to query (defaults to LegacyUpload)",
                },
              ),
              response: {
                400: t.String(),
                401: t.Object({
                  error: t.String(),
                }),
              },
              detail: {
                summary: "Get the data of an upload job",
              },
            },
          )
          .get(
            "/uploadJobsForUser/active-pending/:id",
            async ({ request, query, params, user, set }) => {
              try {
                const { id } = params;
                if (!id) {
                  set.status = "Bad Request";
                  return "invalid request";
                }
                const type = (query.type as JobType) || "LegacyUpload";
                const jobUserId = getUserIdFromUploadJobId(id.toString());
                if (jobUserId !== user.id) {
                  set.status = 401;
                  return {
                    error: "Unauthorized",
                  };
                }
                const result = await getActiveOrPendingJobsForUserId(
                  type,
                  id.toString().toLowerCase(),
                );

                return result;
              } catch (error) {
                console.error(error);
                set.status = 500;
                return {
                  error: `failed to get active jobs for user ${params.id}: ${error}`,
                };
              }
            },
            {
              params: t.Object(
                {
                  id: t.String(),
                },
                {
                  description: "The userid for the jobs to query",
                },
              ),
              query: t.Object(
                {
                  type: t.Optional(t.String()),
                },
                {
                  description:
                    "The type for the jobs to query (defaults to LegacyUpload)",
                },
              ),
              response: {
                400: t.String(),
                401: t.Object({
                  error: t.String(),
                }),
              },
              detail: {
                summary: "Get the data of an upload job (active or pending)",
              },
            },
          ),
    );
