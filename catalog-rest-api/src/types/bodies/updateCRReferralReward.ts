import type { Static } from "elysia";
import { t } from "elysia";
import { chainsSchema } from "../validation/chains";

export const UpdateCRReferralRewardBodySchema = t.Object({
    userId: t.String(),
    enabled: t.Boolean(),
    uuid: t.Optional(t.String()),
    chainId: t.Union([t.String(), t.Number()])
});

export type UpdateCRReferralRewardBody = Static<typeof UpdateCRReferralRewardBodySchema>;