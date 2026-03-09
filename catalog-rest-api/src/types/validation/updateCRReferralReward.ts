import type { Static } from "elysia";
import { t } from "elysia";
import { BearerEncrypted } from "./common";
import { chainsSchema } from "./chains";

export const UpdateCRReferralRewardJobDataSchema = t.Object({
    userId: t.String(),
    enabled: t.Boolean(),
    uuid: t.Optional(t.String()),
    chainId: chainsSchema
});

export type UpdateCRReferralRewardJobData = Static<typeof UpdateCRReferralRewardJobDataSchema>;