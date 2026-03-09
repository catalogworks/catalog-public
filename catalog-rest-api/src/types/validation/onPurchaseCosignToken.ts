import type { Static } from "elysia";
import { t } from "elysia";
import { BearerEncrypted } from "./common";

export const purchaseCosignTokenJobDataSchema = t.Object({
  userId: t.String(),
  trackId: t.String(),
  chainId: t.Union([t.Literal(84532), t.Literal(8453)]),
  referralAddress0: t.Optional(t.String()),
  referralAddress1: t.Optional(t.String()),
  uuid: t.String(),
  bearerEncrypted: t.Optional(BearerEncrypted),
  paypalOrderId: t.Optional(t.String()),
});

export type PurchaseCosignTokenJobData = Static<
  typeof purchaseCosignTokenJobDataSchema
>;
