import type { JobToRemove } from "../../types/bodies/removeJobs";
import { getJobDataById, getJobQueueByType, type JobType } from "./jobData";

export const removeJobs = async (jobs: JobToRemove[], userId: string) => {
  const failedJobsToRemove: string[] = [];

  for (const { jobId, type } of jobs) {
    const jobData = await getJobDataById(type as JobType, jobId);

    if (!jobData) {
      return {
        error: "Job does not exist",
      };
    }

    // ensure that the job is owned by the user
    if (jobData.userId !== userId) {
      return {
        error: "Job does not belong to user",
      };
    }

    const queue = getJobQueueByType(type as JobType);
    if (!queue) {
      return {
        error: "Invalid job type",
      };
    }

    const success = await queue.remove(jobId);
    if (!success) {
      failedJobsToRemove.push(jobId);
    }
  }

  if (failedJobsToRemove.length > 0) {
    return {
      error: "Failed to remove jobs",
    };
  }
  return {
    success: true,
  };
};
