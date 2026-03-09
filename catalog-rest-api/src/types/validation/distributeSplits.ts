import type { Static } from 'elysia';
import { t } from 'elysia';
import { BearerEncrypted } from './common';

export const distributeSplitsJobDataSchema = t.Object({
    userId: t.String(),
    splitAddresses: t.Array(t.String()), // split addresses that have a known balance ,
    uuid: t.String(),
    bearerEncrypted: t.Optional(BearerEncrypted),
    chainId: t.Union([t.String(), t.Number()]),
})

export type DistributeSplitsJobData = Static<typeof distributeSplitsJobDataSchema>;