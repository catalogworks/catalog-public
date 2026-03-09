import type { Static } from "elysia";
import { t } from "elysia";
import { chainsSchema } from "./chains";

export const Submit7702UpgradeJobDataSchema = t.Object({
    userId: t.String(),
    upgradingAddress: t.String(),
    upgradeSignature: t.Object({
        address: t.String(),
        chainId: t.String(),
        nonce: t.String(),
        r: t.String(),
        s: t.String(),
        v: t.String(),
        yParity: t.String()
    }),
    uuid: t.Optional(t.String()),
    chainId: chainsSchema
});

export type Submit7702UpgradeJobData = Static<typeof Submit7702UpgradeJobDataSchema>;