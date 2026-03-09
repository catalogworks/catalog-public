import type { EventEmitter as EventEmitterType } from "node:events";
import { EventEmitter } from "node:events";
import { getJobQueueByType } from "./jobData";
import type { JobType } from "./jobData";
import type { Queue } from "bullmq";
import { QueueEvents } from "bullmq";
import { redisConnectionUpload } from "../../config/redis";
import { UNKNOWN_ERROR } from "../../constants/jobErrors";
import { CustomError } from "./jobErrors";

/**
 * creates a job progress stream for a queue, handling errors by emitting events
 * that are transmitted to client via the /uploadProgressStream endpoint (which is the caller)
 * */
export const createJobProgressStream = (
  queue: Queue,
  filterJobId?: string,
): EventEmitterType => {
  const emitter = new EventEmitter();
  const queueEvents = new QueueEvents(queue.name, {
    connection: redisConnectionUpload,
  });

  const handleJobProgress = async (args: {
    jobId: string;
    data: number | object;
  }) => {
    const { jobId, data: progress } = args;

    if (filterJobId && jobId !== filterJobId) {
      return;
    }
    emitter.emit("progress", progress);
  };

  const handleJobError = async (error: Error) => {
    emitter.emit("error", {
      errorCode:
        error instanceof CustomError
          ? (error as CustomError).code
          : UNKNOWN_ERROR,
    });
  };

  const handleJobFailure = async (arg: {
    jobId: string;
    failedReason: string;
  }) => {
    emitter.emit("error", {
      errorCode: arg.failedReason,
    });
  };

  queueEvents.on("progress", handleJobProgress);
  queueEvents.on("error", handleJobError);
  queueEvents.on("failed", handleJobFailure);

  emitter.on("close", () => {
    queueEvents.removeListener("progress", handleJobProgress);
    queueEvents.removeListener("error", handleJobError);
    queueEvents.removeListener("failed", handleJobFailure);

    queueEvents
      .close()
      .catch((err) => console.error(`Error closing queueEvents: ${err}`));
  });

  return emitter;
};

export const getJobProgressStreamById = (jobType: JobType, jobId: string) => {
  try {
    return createJobProgressStream(getJobQueueByType(jobType), jobId);
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const getJobProgressById = async (jobType: JobType, jobId: string) => {
  try {
    const job = await getJobQueueByType(jobType).getJob(jobId);
    if (!job) {
      throw new Error(`Job not found: ${jobId}`);
    }
    return job.progress;
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const getJobStatusById = async (jobType: JobType, jobId: string) => {
  try {
    const job = await getJobQueueByType(jobType).getJob(jobId);
    if (!job) {
      throw new Error(`Job not found: ${jobId}`);
    }
    return job.getState();
  } catch (error) {
    console.error(error);
    throw error;
  }
};
