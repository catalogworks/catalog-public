import { updateCRReferralRewardQueue } from "../../config/queue";
import {
    UpdateCRReferralRewardBodySchema,
    type UpdateCRReferralRewardBody,
} from "../../types/bodies/updateCRReferralReward";
import { createEngineEndpoint } from "./common";

const buildUpdateCRReferralRewardJobData = (body: UpdateCRReferralRewardBody) => {
    return {
        userId: body.userId,
        enabled: body.enabled,
        uuid: body.uuid,
        chainId: typeof body.chainId === "string" ? Number.parseInt(body.chainId) : body.chainId,
    };
};

export const updateCRReferralRewardRoute = createEngineEndpoint({
    route: "/updateCRReferralReward",
    queue: updateCRReferralRewardQueue,
    jobType: "UpdateCRReferralReward",
    bodySchema: UpdateCRReferralRewardBodySchema,
    summary: "submit a request to update referral reward settings for a user",
    description:
        "submits a request to update referral reward settings, creating a job and submits to queue",
    jobDataBuilder: buildUpdateCRReferralRewardJobData,
    artistOrLabelCheck: true,
});