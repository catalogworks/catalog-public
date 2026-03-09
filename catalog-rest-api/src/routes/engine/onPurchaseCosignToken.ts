import { purchaseCosignTokenQueue } from "../../config/queue";
import {
  PurchaseCosignTokenBodySchema,
  type PurchaseCosignTokenBody,
} from "../../types/bodies/onPurchaseCosignToken";
import { createEngineEndpoint } from "./common";

const buildPurchaseCosignTokenJobData = (body: PurchaseCosignTokenBody) => {
  return {
    userId: body.userId,
    trackId: body.trackId,
    chainId: body.chainId,
    referralAddress0: body.referralAddress0,
    referralAddress1: body.referralAddress1,
    uuid: body.uuid,
    paypalOrderId: body.paypalOrderId,
  };
};

// TODO - use authenticate(x: AuthenticationMethod) to ensure it's called only by a valid payment processor
export const onPurchaseCosignTokenRoute = createEngineEndpoint({
  route: "/onPurchaseCosignToken",
  queue: purchaseCosignTokenQueue,
  jobType: "PurchaseCosignToken",
  bodySchema: PurchaseCosignTokenBodySchema,
  summary: "submit a request to purchase a cosign token on behalf of a buyer",
  description:
    "submits a request to purchase a cosign token, creating a job and submits to queue",
  jobDataBuilder: buildPurchaseCosignTokenJobData,
}).transform((x: PurchaseCosignTokenBody) => {
  if (typeof x.chainId === "string") {
    x.chainId = Number.parseInt(x.chainId) as 84532 | 8453;
  }
});
