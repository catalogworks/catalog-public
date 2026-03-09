import { t } from 'elysia';
import type { Static } from 'elysia';
import { chainsSchema } from "../validation/chains";


export const distributeSplitsBodySchema = t.Object({
    userId: t.String(),
    uuid: t.String(),
    chainId: t.Union([t.String(), chainsSchema]),
    splitAddresses: t.Optional(t.Array(t.String())), // split addresses that have a known balance
})

export type DistributeSplitsBody = Static<typeof distributeSplitsBodySchema>;