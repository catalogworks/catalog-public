import type { Static } from "elysia";
import { t } from "elysia";

export const FundArweaveJobDataSchema = t.Object({
  userId: t.String(),
  amount: t.Number(),
  isDev: t.Boolean(),
  fundTxHash: t.Optional(t.String()),
});

export type FundArweaveJobData = Static<typeof FundArweaveJobDataSchema>;
