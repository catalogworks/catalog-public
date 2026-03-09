import { setupCRAlbumQueue } from "../../config/queue";
import {
  SetupCRAlbumBodySchema,
  type SetupCRAlbumBody,
} from "../../types/bodies/setupCRAlbum";
import { type SetupCRAlbumJobData } from "../../types/validation/setupCRAlbum";
import { createEngineEndpoint } from "./common";

const buildCRAlbumJobData = (body: SetupCRAlbumBody) => {
  return {
    releaseId: body.releaseId,
  };
};

export const setupCRAlbumRoute = createEngineEndpoint<
  typeof SetupCRAlbumBodySchema,
  SetupCRAlbumJobData
>({
  route: "/setupCRAlbum",
  queue: setupCRAlbumQueue,
  jobType: "SetupCRAlbum",
  bodySchema: SetupCRAlbumBodySchema,
  summary: "submit a request to setup an album mint configuration",
  description:
    "submits a request to setup an album mint configuration, creating a job and submits to queue",
  jobDataBuilder: buildCRAlbumJobData,
  artistOrLabelCheck: false,
});
