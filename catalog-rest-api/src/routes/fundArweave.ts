import { base } from "viem/chains";
import { fundArweaveQueue } from "../config/queue";
import {
  FundArweaveBodySchema,
  type FundArweaveBody,
} from "../types/bodies/fundArweave";
import { createEngineEndpoint } from "./engine/common";
import type { AuthParams } from "../utils/auth";
import type { SupportedChainId } from "../types/chains";

export const buildFundArweaveJobData = (body: FundArweaveBody) => {
  return {
    amount: body.amount,
    isDev: body.chainId !== base.id,
  };
};

export const fundArweaveRoute = createEngineEndpoint({
  route: "/fundArweave",
  queue: fundArweaveQueue,
  jobType: "FundArweave",
  bodySchema: FundArweaveBodySchema,
  summary: "submit a request to fund the arweave node",
  description:
    "submits a request to fund the arweave node, creating a job and submits to queue",
  jobDataBuilder: buildFundArweaveJobData,
})
  .authenticate((params: AuthParams) => {
    if (!params.user?.isAdmin) {
      return {
        error: "only admin users can fund arweave",
      };
    }
    return undefined;
  })
  .transform((x: FundArweaveBody) => {
    if (typeof x.amount === "string") {
      x.amount = Number.parseFloat(x.amount);
    }
    if (typeof x.chainId === "string") {
      x.chainId = Number.parseFloat(x.chainId) as SupportedChainId;
    }
  });
