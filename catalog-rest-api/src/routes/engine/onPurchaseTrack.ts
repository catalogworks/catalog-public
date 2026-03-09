import { purchaseCRTrackQueue } from "../../config/queue";
import {
  PurchaseTrackBodySchema,
  type PurchaseTrackBody,
} from "../../types/bodies/onPurchaseTrack";
import { createEngineEndpoint } from "./common";

export const buildPurchaseTrackJobData = (body: PurchaseTrackBody) => {
  return {
    trackId: body.trackId,
    purchasePrice: body.purchasePrice as number,
    paypalOrderId: body.paypalOrderId,
    referrerId: body.referrerId,
  };
};

export const onPurchaseTrackRoute = createEngineEndpoint({
  route: "/onPurchaseTrack",
  queue: purchaseCRTrackQueue,
  jobType: "PurchaseCRTrack",
  bodySchema: PurchaseTrackBodySchema,
  summary: "submit a request to purchase a track on behalf of a buyer",
  description:
    "submits a request to purchase a track, creating a job and submits to queue",
  jobDataBuilder: buildPurchaseTrackJobData,
}).transform((x: PurchaseTrackBody) => {
  if (typeof x.purchasePrice === "string") {
    x.purchasePrice = Number.parseFloat(x.purchasePrice);
  }
});
