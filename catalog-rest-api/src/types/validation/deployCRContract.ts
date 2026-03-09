import { t } from "elysia";
import type { Static } from "elysia";
import { BearerEncrypted } from "./common";
import { chainsSchema } from "./chains";

export const DeployCRContractJobDataSchema = t.Object({
  userId: t.String(),
  bearerEncrypted: t.Optional(BearerEncrypted),
  contractAddress: t.Optional(t.String()),
  chainId: chainsSchema,
});

export type DeployCRContractJobData = Static<
  typeof DeployCRContractJobDataSchema
>;
