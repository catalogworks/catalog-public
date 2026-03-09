import { t } from "elysia";
import type { Static } from "elysia";

export const jobToRemoveSchema = t.Object({
  jobId: t.String(),
  type: t.String(),
});

export const removeJobsSchema = t.Object({
  jobs: t.Union([t.String(), t.Array(jobToRemoveSchema)]),
  type: t.String(),
});

export type JobToRemove = Static<typeof jobToRemoveSchema>;
