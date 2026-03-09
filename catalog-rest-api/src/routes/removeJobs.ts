import type Elysia from "elysia";
import { authenticate } from "../utils/auth/auth";
import axios from "axios";
import {
  REMOVE_JOBS_ROUTE_RESPONSE,
  REMOVE_JOBS_ROUTE_RESPONSE_DETAIL,
} from "../utils/jobs/jobResponse";
import { removeJobsSchema, type JobToRemove } from "../types/bodies/removeJobs";
import { removeJobs } from "../utils/jobs/removeJobs";

// REQUIRED WORKAROUND FOR IRYS DEPENDENCY UNTIL BUN IMPLEMENTS FULL BROTLI SUPPORT
axios.defaults.headers.common["Accept-Encoding"] = "gzip";

export const removeJobsRoute = (app: Elysia) =>
  app
    .derive(() => ({
      user: {} as {
        id: string;
      },
    }))
    .post(
      "/removeJobs",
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

        return await removeJobs(body.jobs as JobToRemove[], user.id);
      },
      {
        transform({ body }) {
          // the formdata contains JSON fields, so we need to parse before validation
          body.jobs = JSON.parse(body.jobs as string);
        },
        body: removeJobsSchema,
        response: REMOVE_JOBS_ROUTE_RESPONSE,
        detail: {
          summary: "removes a list of jobs from the queue",
          description:
            "remove a list of jobs from the queue. The user must be the owner of the job",
          responses: REMOVE_JOBS_ROUTE_RESPONSE_DETAIL,
        },
      },
    );
