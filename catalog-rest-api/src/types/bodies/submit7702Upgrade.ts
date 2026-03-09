import type { Static } from "elysia";
import { t } from "elysia";
import { chainsSchema } from "../validation/chains";

export const Submit7702UpgradeBodySchema = t.Object({
    userId: t.String(),
    upgradingAddress: t.String(),
    upgradeSignature: t.Object({
        address: t.String(),
        chainId: t.Union([t.String(), t.Number()]),
        nonce: t.Union([t.String(), t.Number()]),
        r: t.String(),
        s: t.String(),
        v: t.Union([t.String(), t.Number()]),
        yParity: t.Union([t.String(), t.Number()])
    }),
    uuid: t.Optional(t.String()),
    chainId: chainsSchema
});

export type Submit7702UpgradeBody = Static<typeof Submit7702UpgradeBodySchema>;