import { t } from "elysia";
import type { Static } from "elysia";

export const PurchaseAlbumBodySchema = t.Object({
  userId: t.String(),
  releaseId: t.String(),
  purchasePrice: t.Union([t.String(), t.Number()]),
  uuid: t.String(),
  paypalOrderId: t.Optional(t.String()),
  referrerId: t.Optional(t.String()),
});

export type PurchaseAlbumBody = Static<typeof PurchaseAlbumBodySchema>;
