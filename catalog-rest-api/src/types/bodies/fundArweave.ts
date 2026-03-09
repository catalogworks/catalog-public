import { t } from "elysia";
import type { Static } from "elysia";
import { chainsSchema } from "../validation/chains";

export const FundArweaveBodySchema = t.Object({
  amount: t.Number(),
  uuid: t.String(),
  chainId: t.Union([t.String(), chainsSchema]),
});

export type FundArweaveBody = Static<typeof FundArweaveBodySchema>;
