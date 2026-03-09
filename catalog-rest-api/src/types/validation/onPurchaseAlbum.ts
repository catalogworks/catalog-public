import type { Static } from "elysia";
import { t } from "elysia";
import { BearerEncrypted } from "./common";

export const purchaseAlbumJobDataSchema = t.Object({
  userId: t.String(),
  releaseId: t.String(),
  purchasePrice: t.Number(),
  uuid: t.String(),
  bearerEncrypted: t.Optional(BearerEncrypted),
  paypalOrderId: t.Optional(t.String()),
  referrerId: t.Optional(t.String()),
});

export type PurchaseAlbumJobData = Static<typeof purchaseAlbumJobDataSchema>;
