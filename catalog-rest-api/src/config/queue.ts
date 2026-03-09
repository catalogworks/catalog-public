import { Queue, type QueueOptions } from "bullmq";
import { redisConnectionUpload } from "./redis";

export const thirtyDayTTL = 30 * 24 * 60 * 60 * 1000;

export const UPLOAD_TRACK_QUEUE_NAME = "uploadQueue";
export const UPLOAD_AUDIO_QUEUE_NAME = "uploadAudioQueue";
export const UPLOAD_ARTWORK_QUEUE_NAME = "uploadArtworkQueue";
export const UPLOAD_RELEASE_QUEUE_NAME = "uploadReleaseQueue";
export const EDIT_RELEASE_QUEUE_NAME = "editReleaseQueue";
export const DEPLOY_CR_CONTRACT_QUEUE_NAME = "deployCRContract";
export const UPLOAD_PROFILE_PICTURE_QUEUE_NAME = "uploadProfilePicture";
export const PURCHASE_CR_TRACK_QUEUE_NAME = "purchaseCRTrack";
export const PURCHASE_CR_ALBUM_QUEUE_NAME = "purchaseCRAlbum";
export const SETUP_CR_ALBUM_QUEUE_NAME = "setupCRAlbum";
export const SETUP_CR_TRACK_QUEUE_NAME = "setupCRTrack";
export const WITHDRAW_USDC_QUEUE_NAME = "withdrawUSDC";
export const UPDATE_CR_PAYOUT_ADDRESS_QUEUE_NAME = "updateCRPayoutAddress";
export const UPDATE_CR_REFERRAL_REWARD_QUEUE_NAME = "updateCRReferralReward";
export const PURCHASE_COSIGN_TOKEN_QUEUE_NAME = "purchaseCosignToken";
export const DISTRIBUTE_SPLITS_QUEUE_NAME = "distributeSplits";
export const FUND_ARWEAVE_QUEUE_NAME = "fundArweave";
export const UPLOAD_PROFILE_HEADER_QUEUE_NAME = "uploadProfileHeader";
export const UPLOAD_RELEASE_BACKGROUND_QUEUE_NAME = "uploadReleaseBackground";
export const SUBMIT_7702_UPGRADE_QUEUE_NAME = "submit7702Upgrade";

const queueOptions = {
  connection: redisConnectionUpload,
  defaultJobOptions: {
    attempts: 2,
    backoff: {
      type: "exponential",
      delay: 1000,
    },
    removeOnComplete: {
      age: thirtyDayTTL,
    },
    removeOnFail: {
      age: thirtyDayTTL,
    },
  },
};

const engineQueueOptions: QueueOptions = {
  connection: redisConnectionUpload,
  defaultJobOptions: {
    attempts: 4,
    backoff: {
      type: "exponential",
      delay: 20000, // larger backoff period for thirdweb/engine calls (roughly transaction completion time)
    },
    removeOnComplete: {
      age: thirtyDayTTL,
    },
    removeOnFail: {
      age: thirtyDayTTL,
    },
  },
};

export const uploadQueue = new Queue(UPLOAD_TRACK_QUEUE_NAME, queueOptions);

export const uploadAudioQueue = new Queue(
  UPLOAD_AUDIO_QUEUE_NAME,
  queueOptions,
);

export const uploadArtworkQueue = new Queue(
  UPLOAD_ARTWORK_QUEUE_NAME,
  queueOptions,
);

export const uploadReleaseQueue = new Queue(
  UPLOAD_RELEASE_QUEUE_NAME,
  queueOptions,
);

export const editReleaseQueue = new Queue(
  EDIT_RELEASE_QUEUE_NAME,
  queueOptions,
);

export const deployCRContractQueue = new Queue(
  DEPLOY_CR_CONTRACT_QUEUE_NAME,
  queueOptions,
);

export const uploadProfilePictureQueue = new Queue(
  UPLOAD_PROFILE_PICTURE_QUEUE_NAME,
  queueOptions,
);

export const purchaseCRTrackQueue = new Queue(
  PURCHASE_CR_TRACK_QUEUE_NAME,
  engineQueueOptions,
);

export const purchaseCRAlbumQueue = new Queue(
  PURCHASE_CR_ALBUM_QUEUE_NAME,
  engineQueueOptions,
);

export const setupCRAlbumQueue = new Queue(
  SETUP_CR_ALBUM_QUEUE_NAME,
  engineQueueOptions,
);

export const setupCRTrackQueue = new Queue(
  SETUP_CR_TRACK_QUEUE_NAME,
  engineQueueOptions,
);

export const updateCRPayoutAddressQueue = new Queue(
  UPDATE_CR_PAYOUT_ADDRESS_QUEUE_NAME,
  engineQueueOptions,
);

export const purchaseCosignTokenQueue = new Queue(
  PURCHASE_COSIGN_TOKEN_QUEUE_NAME,
  engineQueueOptions,
);

export const distributeSplitsQueue = new Queue(
  DISTRIBUTE_SPLITS_QUEUE_NAME,
  engineQueueOptions,
);

export const fundArweaveQueue = new Queue(FUND_ARWEAVE_QUEUE_NAME, {
  connection: redisConnectionUpload,
  defaultJobOptions: {
    attempts: 1,
    backoff: {
      type: "exponential",
      delay: 1000,
    },
    removeOnComplete: {
      age: thirtyDayTTL,
    },
    removeOnFail: {
      age: thirtyDayTTL,
    },
  },
});

export const withdrawUSDCQueue = new Queue(
  WITHDRAW_USDC_QUEUE_NAME,
  engineQueueOptions,
);

export const uploadProfileHeaderQueue = new Queue(
  UPLOAD_PROFILE_HEADER_QUEUE_NAME,
  queueOptions,
);

export const uploadReleaseBackgroundQueue = new Queue(
  UPLOAD_RELEASE_BACKGROUND_QUEUE_NAME,
  queueOptions,
);

export const updateCRReferralRewardQueue = new Queue(
  UPDATE_CR_REFERRAL_REWARD_QUEUE_NAME,
  engineQueueOptions,
);

export const submit7702UpgradeQueue = new Queue(
  SUBMIT_7702_UPGRADE_QUEUE_NAME,
  engineQueueOptions,
);

