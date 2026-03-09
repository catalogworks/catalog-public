// Constants
import { JOB_ALREADY_EXISTS, UNKNOWN_ERROR } from "../../constants/jobErrors";

// Utils
import { CustomError } from "./jobErrors";
import { getHashedString } from "../files/hashUtils";
import { checkIfJobExists, type JobType } from "./jobData";
import { generateJobId } from "./jobId";
import { extractUserFromJWT } from "../auth/jwt";

// Types
import type { UploadProfilePictureJobData } from "../../types/validation/uploadProfilePicture";
import type { UploadCRArtworkJobData } from "../../workers/uploadCRArtworkWorker";
import type { UploadCRAudioJobData } from "../../workers/uploadCRAudioWorker";
import type { UploadReleaseJobData } from "../../workers/uploadReleaseWorker";
import type { FundArweaveJobData } from "../../types/validation/fundArweave";
import type { EditReleaseJobData } from "../../workers/editReleaseWorker";
import type { EngineJobData } from "../../routes/engine/common";
import type { UploadBody } from "../../types/bodies/common";
import type { Queue } from "bullmq";
import type { UploadProfileHeaderJobData } from "../../types/validation/uploadProfileHeader";
import type { UploadReleaseBackgroundJobData } from "../../types/validation/uploadReleaseBackground";

interface StatusError {
  status: number;
  message: string;
  code?: string;
}

export type JobResponse =
  | { error: StatusError; data?: never }
  | { error?: never; data: { jobId: string } };

export type JobData =
  | UploadCRArtworkJobData
  | UploadCRAudioJobData
  | UploadReleaseJobData
  | EditReleaseJobData
  | UploadProfilePictureJobData
  | FundArweaveJobData
  | UploadReleaseBackgroundJobData
  | EngineJobData
  | UploadProfileHeaderJobData;

export interface JobRequest<T> {
  constructJobData: (
    jobId: string,
    userId: string,
    body: T,
    authorization?: string,
    artist?: string,
  ) => Promise<JobData>;
  queue: Queue;
  jobType: JobType;
  jobName: string;
  body: T;
  user: { id: string };
  authorization: string;
  useDeterministicJobId: boolean;
}

/**
 * generic function for kicking off upload jobs (release, artwork, or audio)
 * @param jobRequest{JobRequest<T>} - the upload request to kick off
 * @returns {Promise<JobResponse>} - a jobId or an error
 */
export const handleUploadJob = async <T extends UploadBody>({
  constructJobData,
  queue,
  jobName,
  jobType,
  body,
  user,
  authorization,
  useDeterministicJobId,
}: JobRequest<T>): Promise<JobResponse> => {
  try {
    const extractedUser = extractUserFromJWT(authorization);
    const deterministicJobId = generateJobId(body, user.id);

    const jobId = useDeterministicJobId
      ? deterministicJobId
      : deterministicJobId + getHashedString(Math.random().toString());

    // check that job id is unique and files not already uploaded
    const validNewJob = await checkIfJobExists(jobType, jobId);
    if (!validNewJob) {
      return {
        error: {
          message: `Job (${jobId}) already exists`,
          status: 400,
          code: JOB_ALREADY_EXISTS,
        },
      };
    }

    const jobData = await constructJobData(
      jobId,
      user.id,
      body,
      authorization,
      extractedUser.name,
    );

    // submit job to queue
    const res = await queue.add(jobName, jobData, { jobId: jobId });

    return { data: { jobId: res.id as string } };
  } catch (error) {
    console.error(error);
    if (error instanceof CustomError) {
      const customError = error as CustomError;
      return {
        error: {
          status: 400,
          message: customError.messageText,
          code: customError.message,
        },
      };
    }
    return {
      error: {
        status: 400,
        message: "unknown error",
        code: UNKNOWN_ERROR,
      },
    };
  }
};
