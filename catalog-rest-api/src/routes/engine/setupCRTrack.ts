import { setupCRTrackQueue } from "../../config/queue";
import {
  SetupCRTrackBodySchema,
  type SetupCRTrackBody,
} from "../../types/bodies/setupCRTrack";
import { type SetupCRTrackJobData } from "../../types/validation/setupCRTrack";
import { createEngineEndpoint } from "./common";

const buildCRTrackJobData = (body: SetupCRTrackBody) => {
  return {
    trackId: body.trackId,
  };
};

export const setupCRTrackRoute = createEngineEndpoint<
  typeof SetupCRTrackBodySchema,
  SetupCRTrackJobData
>({
  route: "/setupCRTrack",
  queue: setupCRTrackQueue,
  jobType: "SetupCRTrack",
  bodySchema: SetupCRTrackBodySchema,
  summary:
    "submit a request to setup a track (prior to injected wallet purchase)",
  description:
    "submits a request to setup a track, creating a job and submits to queue",
  jobDataBuilder: buildCRTrackJobData,
  artistOrLabelCheck: false,
});
