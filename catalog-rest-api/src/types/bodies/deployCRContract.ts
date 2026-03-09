import { t } from "elysia";
import type { Static } from "elysia";

export const deployCRContractBodySchema = t.Object({
  userId: t.Optional(t.String()),
  uuid: t.String(),
  chainId: t.Union([t.String(), t.Number()])
});

export type DeployCRContractBody = Static<typeof deployCRContractBodySchema>;
