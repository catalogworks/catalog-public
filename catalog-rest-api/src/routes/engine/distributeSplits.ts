import { distributeSplitsQueue } from '../../config/queue';
import { distributeSplitsBodySchema } from '../../types/bodies/distributeSplits';
import { createEngineEndpoint } from './common';
import type { DistributeSplitsJobData } from '../../types/validation/distributeSplits';
import type { SupportedChainId } from '../../types/chains';

export const distributeSplitsRoute = createEngineEndpoint<typeof distributeSplitsBodySchema, DistributeSplitsJobData>({
    route: '/distributeSplits',
    queue: distributeSplitsQueue,
    jobType: "DistributeSplits",
    bodySchema: distributeSplitsBodySchema,
    summary: "submit a request to distribute splits for a user",
    jobDataBuilder: (job) => ({ chainId: job.chainId as SupportedChainId }),
}).transform((x) => {
    if (typeof x.chainId === "string") {
        x.chainId = Number.parseInt(x.chainId);
    }

    if (typeof x.splitAddresses === "string") {
        // convert to array from "[]"
        x.splitAddresses = JSON.parse(x.splitAddresses);
    }
});