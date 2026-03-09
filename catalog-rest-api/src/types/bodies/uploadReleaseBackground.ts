import { t } from "elysia";
import type { Static } from "elysia";
import { MAX_PROFILE_HEADER_SIZE } from "../../config/fileSize";

export const uploadReleaseBackgroundBodySchema = t.Object({
  uuid: t.String(),
  releaseId: t.String(),
  imageFile: t.File({
    maxSize: MAX_PROFILE_HEADER_SIZE,
    type: "image",
  }),
});

export type UploadReleaseBackgroundBody = Static<
  typeof uploadReleaseBackgroundBodySchema
>;