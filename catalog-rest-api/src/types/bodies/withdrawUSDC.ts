import { t } from "elysia";
import type { Static } from "elysia";
import { chainsSchema } from "../validation/chains";

export const withdrawUSDCBodySchema = t.Object({
  userId: t.Optional(t.String()),
  recipient: t.String(),
  value: t.String(),
  validAfter: t.String(),
  validBefore: t.String(),
  nonce: t.String(),
  signature: t.String(),
  uuid: t.String(),
  chainId: t.Union([t.String(), chainsSchema]),
});

export type WithdrawUSDCBody = Static<typeof withdrawUSDCBodySchema>;
