import { t } from "elysia";
import type { Static } from "elysia";

export const PurchaseCosignTokenBodySchema = t.Object({
  userId: t.String(),
  trackId: t.String(),
  chainId: t.Union([t.Literal(84532), t.Literal(8453)]),
  referralAddress0: t.Optional(t.String()),
  referralAddress1: t.Optional(t.String()),
  uuid: t.String(),
  paypalOrderId: t.Optional(t.String()),
});

export type PurchaseCosignTokenBody = Static<
  typeof PurchaseCosignTokenBodySchema
>;
