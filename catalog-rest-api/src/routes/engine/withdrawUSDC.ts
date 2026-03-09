import { withdrawUSDCQueue } from "../../config/queue";
import {
  withdrawUSDCBodySchema,
  type WithdrawUSDCBody,
} from "../../types/bodies/withdrawUSDC";
import type { SupportedChainId } from "../../types/chains";
import { createEngineEndpoint } from "./common";

export const buildWithdrawUSDCJobData = (body: WithdrawUSDCBody) => {
  return {
    ...body,
  };
};

export const withdrawUSDCRoute = createEngineEndpoint({
  route: "/withdrawUSDC",
  queue: withdrawUSDCQueue,
  jobType: "WithdrawUSDC",
  bodySchema: withdrawUSDCBodySchema,
  summary: "submit a request to withdrawUSDC on behalf of a buyer",
  description:
    "submits a request to withdraw USDC, creating a job and submits to queue",
  jobDataBuilder: buildWithdrawUSDCJobData,
}).transform((body) => {
  if (typeof body.chainId === "string") {
    body.chainId = Number.parseInt(body.chainId) as SupportedChainId;
  }
});
