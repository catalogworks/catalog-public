import { t } from "elysia";
import type { Static } from "elysia";

export const PurchaseTrackBodySchema = t.Object({
  userId: t.String(),
  trackId: t.String(),
  purchasePrice: t.Union([t.String(), t.Number()]),
  uuid: t.String(),
  paypalOrderId: t.Optional(t.String()),
  referrerId: t.Optional(t.String()),
});

export type PurchaseTrackBody = Static<typeof PurchaseTrackBodySchema>;
