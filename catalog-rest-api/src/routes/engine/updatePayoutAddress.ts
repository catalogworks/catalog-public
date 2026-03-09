import { updateCRPayoutAddressQueue } from "../../config/queue";
import {
  UpdateCRPayoutAddressBodySchema,
  type UpdateCRPayoutAddressBody,
} from "../../types/bodies/updateCRPayoutAddress";
import { createEngineEndpoint } from "./common";

const buildUpdateCRPayoutJobData = (body: UpdateCRPayoutAddressBody) => {
  return {
    releaseId: body.releaseId,
  };
};

export const updateCRPayoutRoute = createEngineEndpoint({
  route: "/updateCRPayoutAddress",
  queue: updateCRPayoutAddressQueue,
  jobType: "UpdateCRPayoutAddress",
  bodySchema: UpdateCRPayoutAddressBodySchema,
  summary: "submit a request to relay payout address updates for a release",
  description:
    "submits a request to relay payout address updates, creating a job and submits to queue",
  jobDataBuilder: buildUpdateCRPayoutJobData,
});
