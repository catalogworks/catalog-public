import type { PurchaseAlbumBody } from "../../types/bodies/onPurchaseAlbum";
import type { PurchaseTrackBody } from "../../types/bodies/onPurchaseTrack";
import type { PurchaseCosignTokenBody } from "../../types/bodies/onPurchaseCosignToken";

import type { JobResponse } from "../jobs/jobEndpoint";
import { generateJobId } from "../jobs/jobId";
import type { Queue } from "bullmq";
import { checkIfJobExists, type JobType } from "../jobs/jobData";
import { getHashedString } from "../files/hashUtils";
import { JOB_ALREADY_EXISTS } from "../../constants/jobErrors";
import { constructJobNameFromType } from "../../routes/engine/common";

type PayPalPurchaseBodys =
  | PurchaseAlbumBody
  | PurchaseTrackBody
  | PurchaseCosignTokenBody;

export type PayPalJobType = Omit<
  JobType,
  | "UploadCRArtwork"
  | "UploadCRAudio"
  | "UploadRelease"
  | "EditRelease"
  | "LegacyUpload"
  | "UploadAudio"
  | "EditRelease"
  | "UploadArtwork"
  | "UploadRelease"
  | "DeployCRContract"
  | "UploadProfilePicture"
>;

interface PayPalJobRequest<T> {
  queue: Queue;
  jobType: PayPalJobType;
  body: T;
  user: {
    id: string;
  };
  useDeterministicJobId: boolean;
}

/**
 * generic function for initiating paypal purchase jobs
 * @param jobRequest{JobRequest<T>} - the purchase request to kick off
 * @returns {Promise<JobResponse>} - a jobId or an error
 */
export const handlePayPalPurchaseJob = async <T extends PayPalPurchaseBodys>({
  queue,
  jobType,
  body,
  user,
  useDeterministicJobId,
}: PayPalJobRequest<T>): Promise<JobResponse> => {
  try {
    const deterministicJobId = generateJobId(body, user.id);

    const jobId = useDeterministicJobId
      ? deterministicJobId
      : deterministicJobId + getHashedString(Math.random().toString());

    // check that jobId is unique/does not already exist
    const validNewJob = await checkIfJobExists(jobType as JobType, jobId);

    if (!validNewJob) {
      return {
        error: {
          status: 409,
          message: "Job already exists",
          code: JOB_ALREADY_EXISTS,
        },
      };
    }

    const jobData = body;

    const jobName = constructJobNameFromType(jobType as JobType);

    // submit job to queue
    const res = await queue.add(jobName, jobData, {
      jobId: jobId,
    });

    return {
      data: {
        jobId: res.id as string,
      },
    };
  } catch (error) {
    console.error(error);

    if (error instanceof Error) {
      return {
        error: {
          status: 500,
          message: error.message,
        },
      };
    }

    return {
      error: {
        status: 500,
        message: "An unknown error occurred",
      },
    };
  }
};
