import type {
  PayPalPurchaseMetadata,
  PayPalPurchaseType,
} from "../../types/bodies/paypal";
import type { PurchaseCosignTokenBody } from "../../types/bodies/onPurchaseCosignToken";

import {
  handlePayPalPurchaseJob,
  type PayPalJobType,
} from "./paypalEngineFunctions";

import { PAYPAL_SLIPPAGE_THRESHOLD } from "../../constants/price";

import {
  purchaseCosignTokenQueue,
  purchaseCRAlbumQueue,
  purchaseCRTrackQueue,
} from "../../config/queue";
import type { Queue } from "bullmq";
import { JOB_ALREADY_EXISTS } from "../../constants/jobErrors";
import type { PurchaseTrackJobData } from "../../types/validation/onPurchaseTrack";
import type { PurchaseAlbumJobData } from "../../types/validation/onPurchaseAlbum";

type PayPalPurchaseBodyType =
  | PurchaseTrackJobData
  | PurchaseAlbumJobData
  | PurchaseCosignTokenBody;

interface PayPalPurchaseJobConfig<T extends PayPalPurchaseBodyType> {
  queue: Queue;
  jobType: PayPalJobType;
  buildBody: (
    input: PayPalPurchaseMetadata,
    amount: string,
    paypalId: string,
  ) => T;
  user: {
    id: string;
  };
}

const buildPayPalPurchaseJobData = <T extends PayPalPurchaseBodyType>(
  input: PayPalPurchaseMetadata,
  amount: string,
  paypalId: string,
  builder: (
    input: PayPalPurchaseMetadata,
    amount: string,
    paypalId: string,
  ) => T,
): T => {
  const recipientAddress = input.recipientAddress
    ? input.recipientAddress
    : input.buyerAddress;
  return builder({ ...input, recipientAddress }, amount, paypalId);
};

export const buildPayPalPurchaseAlbumJobData = (
  input: PayPalPurchaseMetadata,
  amount: string,
  paypalId: string,
): PurchaseAlbumJobData => {
  if (!input.releaseId) {
    throw new Error(
      "Invalid metadata format for album purchase: missing releaseId",
    );
  }
  const recipientAddress = input.recipientAddress
    ? input.recipientAddress
    : input.buyerAddress;

  const returnData: PurchaseAlbumJobData = {
    userId: recipientAddress,
    releaseId: input.releaseId,
    purchasePrice: Number.parseFloat(amount),
    uuid: paypalId,
    paypalOrderId: paypalId,
    referrerId: input.referralAddress0,
  };

  return returnData;
};

export const buildPayPalPurchaseTrackJobData = (
  input: PayPalPurchaseMetadata,
  amount: string,
  paypalId: string,
): PurchaseTrackJobData => {
  if (!input.trackId) {
    throw new Error(
      "Invalid metadata format for track purchase: missing trackId",
    );
  }
  const recipientAddress = input.recipientAddress
    ? input.recipientAddress
    : input.buyerAddress;

  const returnData: PurchaseTrackJobData = {
    userId: recipientAddress,
    trackId: input.trackId,
    purchasePrice: Number.parseFloat(amount),
    uuid: paypalId,
    paypalOrderId: paypalId,
    referrerId: input.referralAddress0,
  };

  return returnData;
};

export const buildPayPalPurchaseCosignTokenJobData = (
  input: PayPalPurchaseMetadata,
  amount: string,
  paypalId: string,
): PurchaseCosignTokenBody => {
  if (!input.trackId) {
    throw new Error(
      "Invalid metadata format for cosign token purchase: missing trackId",
    );
  }

  let chainId = 84532;

  if (input.chainId && typeof input.chainId === "number") {
    chainId = input.chainId;
  } else if (input.chainId && typeof input.chainId === "string") {
    chainId = Number.parseInt(input.chainId);
  }

  const recipientAddress = input.recipientAddress
    ? input.recipientAddress
    : input.buyerAddress;

  const returnData: PurchaseCosignTokenBody = {
    userId: recipientAddress,
    trackId: input.trackId,
    chainId: chainId as 84532 | 8453,
    referralAddress0: input.referralAddress0,
    referralAddress1: input.referralAddress1,
    uuid: paypalId,
    paypalOrderId: paypalId,
  };

  return returnData;
};

const paypalPurchaseConfigs: Record<
  PayPalPurchaseType,
  PayPalPurchaseJobConfig<PayPalPurchaseBodyType>
> = {
  track: {
    queue: purchaseCRTrackQueue,
    jobType: "PurchaseCRTrack",
    buildBody: buildPayPalPurchaseTrackJobData,
    user: {
      id: "",
    },
  },
  release: {
    queue: purchaseCRAlbumQueue,
    jobType: "PurchaseCRAlbum",
    buildBody: buildPayPalPurchaseAlbumJobData,
    user: {
      id: "",
    },
  },
  cosign: {
    queue: purchaseCosignTokenQueue,
    jobType: "PurchaseCosignToken",
    buildBody: buildPayPalPurchaseCosignTokenJobData,
    user: {
      id: "",
    },
  },
  batch: {
    queue: purchaseCRAlbumQueue,
    jobType: "PurchaseBatch",
    buildBody: (input, amount, paypalId) => {
      throw new Error("Batch purchases not supported for PayPal");
    },
    user: {
      id: "",
    },
  },
};

/**
 * Create and dispatch a PayPal purchase job based on the input metadata
 * @param input metadata object
 * @param amount string dollar amount
 * @param paypalId string paypal order id
 * @returns jobId
 */
export const createAndDispatchPayPalPurchaseJob = async (
  input: PayPalPurchaseMetadata,
  amount: string,
  paypalId: string,
): Promise<string> => {
  try {
    const purchaseType = input.purchaseType;
    const config = paypalPurchaseConfigs[purchaseType];

    if (!config) {
      throw new Error(`Invalid purchase type: ${purchaseType}`);
    }

    const body = buildPayPalPurchaseJobData(
      input,
      amount,
      paypalId,
      config.buildBody,
    );

    const jobConfig: PayPalPurchaseJobConfig<typeof body> = {
      ...config,
      user: {
        id: input.recipientAddress
          ? input.recipientAddress
          : input.buyerAddress,
      },
    };

    const res = await handlePayPalPurchaseJob<typeof body>({
      queue: jobConfig.queue,
      jobType: jobConfig.jobType,
      body,
      user: jobConfig.user,
      useDeterministicJobId: true,
    });

    if (res.error?.code === JOB_ALREADY_EXISTS) {
      throw new Error(res.error.message);
    }

    if (res.error) {
      throw new Error(
        `Failed to create and dispatch purchase job: ${res.error}`,
      );
    }

    if (!res.data?.jobId) {
      throw new Error("Job creation failed: no job ID returned");
    }

    console.log(`Successfully dispatched purchase job: ${res.data.jobId}`);
    return res.data.jobId;
  } catch (error) {
    console.error(error);
    throw new Error(`Failed to create and dispatch purchase job: ${error}`);
  }
};

interface PaypalSlippageResult {
  isWithinThreshold: boolean;
  percentageSlippage: number;
  slippageRequired: boolean;
}

export const checkForPaypalInternationalFeeSlippage = (
  expectedInputAmount: number,
  actualInputAmount: number,
): PaypalSlippageResult => {
  if (expectedInputAmount === actualInputAmount) {
    return {
      isWithinThreshold: true,
      percentageSlippage: 0,
      slippageRequired: false,
    };
  }
  // Calculate percentage difference
  const percentageDiff =
    Math.abs((actualInputAmount - expectedInputAmount) / expectedInputAmount) *
    100;

  // Check if within threshold
  const isWithinThreshold = percentageDiff <= PAYPAL_SLIPPAGE_THRESHOLD;
  const percentageSlippage = Number(percentageDiff.toFixed(2));
  const slippageRequired = true;

  return { isWithinThreshold, percentageSlippage, slippageRequired };
};
