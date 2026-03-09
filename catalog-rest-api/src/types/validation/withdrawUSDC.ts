import type { Static } from "elysia";
import { t } from "elysia";
import { chainsSchema } from "./chains";

export const withdrawUSDCJobDataSchema = t.Object({
  userId: t.String(),
  recipient: t.String(),
  value: t.String(),
  validAfter: t.String(),
  validBefore: t.String(),
  nonce: t.String(),
  signature: t.String(),
  transactionHash: t.Optional(t.String()),
  chainId: chainsSchema,
});

export type WithdrawUSDCJobData = Static<typeof withdrawUSDCJobDataSchema>;
