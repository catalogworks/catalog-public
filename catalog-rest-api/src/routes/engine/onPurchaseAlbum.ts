import { purchaseCRAlbumQueue } from "../../config/queue";
import {
  PurchaseAlbumBodySchema,
  type PurchaseAlbumBody,
} from "../../types/bodies/onPurchaseAlbum";
import { createEngineEndpoint } from "./common";

const buildPurchaseAlbumJobData = (body: PurchaseAlbumBody) => {
  return {
    releaseId: body.releaseId,
    purchasePrice: body.purchasePrice as number,
    paypalOrderId: body.paypalOrderId,
    referrerId: body.referrerId,
  };
};

// TODO - use authenticate(x: AuthenticationMethod) to ensure it's called only by a valid payment processor
export const onPurchaseAlbumRoute = createEngineEndpoint({
  route: "/onPurchaseAlbum",
  queue: purchaseCRAlbumQueue,
  jobType: "PurchaseCRAlbum",
  bodySchema: PurchaseAlbumBodySchema,
  summary: "submit a request to purchase an album on behalf of a buyer",
  description:
    "submits a request to purchase an album, creating a job and submits to queue",
  jobDataBuilder: buildPurchaseAlbumJobData,
}).transform((x: PurchaseAlbumBody) => {
  if (typeof x.purchasePrice === "string") {
    x.purchasePrice = Number.parseFloat(x.purchasePrice);
  }
});
