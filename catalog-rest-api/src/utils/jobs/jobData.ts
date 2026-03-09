import type { Job, Queue } from "bullmq";
import {
  deployCRContractQueue,
  uploadAudioQueue,
  uploadQueue,
  uploadReleaseQueue,
  editReleaseQueue,
  uploadArtworkQueue,
  uploadProfilePictureQueue,
  purchaseCRTrackQueue,
  purchaseCRAlbumQueue,
  setupCRAlbumQueue,
  updateCRPayoutAddressQueue,
  purchaseCosignTokenQueue,
  setupCRTrackQueue,
  distributeSplitsQueue,
  fundArweaveQueue,
  withdrawUSDCQueue,
  uploadProfileHeaderQueue,
  uploadReleaseBackgroundQueue,
  updateCRReferralRewardQueue,
  submit7702UpgradeQueue,
} from "../../config/queue";
import type { UploadTrackJobData } from "../../workers/uploadTrackWorker";

export type JobType =
  | "LegacyUpload"
  | "UploadAudio"
  | "EditRelease"
  | "UploadArtwork"
  | "UploadRelease"
  | "DeployCRContract"
  | "UploadProfilePicture"
  | "PurchaseCRTrack"
  | "PurchaseCRAlbum"
  | "UpdateCRPayoutAddress"
  | "SetupCRAlbum"
  | "SetupCRTrack"
  | "PurchaseCosignToken"
  | "DistributeSplits"
  | "FundArweave"
  | "WithdrawUSDC"
  | "UploadProfileHeader"
  | "UploadReleaseBackground"
  | "UpdateCRReferralReward"
  | "Submit7702Upgrade";

export const getJobQueueByType = (jobType: JobType): Queue => {
  switch (jobType) {
    case "EditRelease":
      return editReleaseQueue;
    case "LegacyUpload":
      return uploadQueue;
    case "UploadArtwork":
      return uploadArtworkQueue;
    case "UploadAudio":
      return uploadAudioQueue;
    case "UploadRelease":
      return uploadReleaseQueue;
    case "DeployCRContract":
      return deployCRContractQueue;
    case "UploadProfilePicture":
      return uploadProfilePictureQueue;
    case "PurchaseCRTrack":
      return purchaseCRTrackQueue;
    case "PurchaseCRAlbum":
      return purchaseCRAlbumQueue;
    case "SetupCRAlbum":
      return setupCRAlbumQueue;
    case "SetupCRTrack":
      return setupCRTrackQueue;
    case "UpdateCRPayoutAddress":
      return updateCRPayoutAddressQueue;
    case "PurchaseCosignToken":
      return purchaseCosignTokenQueue;
    case "DistributeSplits":
      return distributeSplitsQueue;
    case "FundArweave":
      return fundArweaveQueue;
    case "WithdrawUSDC":
      return withdrawUSDCQueue;
    case "UploadProfileHeader":
      return uploadProfileHeaderQueue;
    case "UploadReleaseBackground":
      return uploadReleaseBackgroundQueue;
    case "UpdateCRReferralReward":
      return updateCRReferralRewardQueue;
    case "Submit7702Upgrade":
      return submit7702UpgradeQueue;
    default:
      throw new Error("Invalid Job Type");
  }
};

const formatJobs = async (jobs: Job[]) => {
  const returnData = jobs.map(async (job: Job) => {
    return {
      id: job.id,
      name: job.name,
      data: job.data,
      opts: job.opts,
      timestamp: job.timestamp,
      attemptsMade: job.attemptsMade,
      progress: job.progress,
      returnvalue: job.returnvalue,
      stacktrace: job.stacktrace,
      status: await job.getState(),
    };
  });
  return Promise.all(returnData);
};

export const getJobDataById = async (jobType: JobType, jobId: string) => {
  try {
    const job = await getJobQueueByType(jobType).getJob(jobId);
    if (!job) {
      throw new Error(`Job not found: ${jobId}`);
    }
    return job.data as UploadTrackJobData;
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const getJobById = async (jobType: JobType, jobId: string) => {
  try {
    const job = await getJobQueueByType(jobType).getJob(jobId);
    if (!job) {
      throw new Error(`Job not found: ${jobId}`);
    }
    return job;
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const getJobsByUserId = async (jobType: JobType, userId: string) => {
  try {
    const jobs = await getJobQueueByType(jobType).getJobs(
      [
        "active",
        "completed",
        "delayed",
        "failed",
        "paused",
        "repeat",
        "waiting",
      ],
      0,
      1000,
    );
    const filteredJobs = jobs.filter((job: Job) => job.data.userId === userId);
    const formattedJobs = await formatJobs(filteredJobs);
    return formattedJobs;
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const checkIfJobExists = async (jobType: JobType, jobId: string) => {
  try {
    const job = await getJobQueueByType(jobType).getJob(jobId);
    const jobState = job ? await job.getState() : null;
    if (job && jobState && jobState === "failed" && job.attemptsMade >= 2) {
      return false;
    }
    return !job;
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const getActiveJobsForUserId = async (
  jobType: JobType,
  userId: string,
) => {
  try {
    const jobs = await getJobQueueByType(jobType).getJobs(["active"], 0, 1000);
    const filteredJobs = jobs.filter((job: Job) => job.data.userId === userId);
    const formattedJobs = await formatJobs(filteredJobs);
    return formattedJobs;
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const getActiveOrPendingJobsForUserId = async (
  jobType: JobType,
  userId: string,
) => {
  try {
    const jobs = await getJobQueueByType(jobType).getJobs(
      ["active", "waiting"],
      0,
      1000,
    );
    const filteredJobs = jobs.filter((job: Job) => job.data.userId === userId);
    const formattedJobs = await formatJobs(filteredJobs);
    return formattedJobs;
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const getActiveJobIdsForUserId = async (
  jobType: JobType,
  userId: string,
) => {
  try {
    const jobs = await getJobQueueByType(jobType).getJobs(["active"], 0, 1000);
    return jobs
      .filter((job: Job) => job.data.userId === userId)
      .map((job: Job) => job.id);
  } catch (error) {
    console.error(error);
    throw error;
  }
};
