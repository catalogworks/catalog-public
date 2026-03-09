import type { Static } from "elysia";
import { t } from "elysia";
import { BearerEncrypted } from "./common";

export const UploadReleaseBackgroundJobDataSchema = t.Object({
  userId: t.String(),
  bearerEncrypted: BearerEncrypted,
  imageFilePath: t.String(),
  imageFileName: t.String(),
  uuid: t.String(),
  releaseId: t.String(),
  pictureURI: t.Optional(t.String()),
});

export type UploadReleaseBackgroundJobData = Static<
  typeof UploadReleaseBackgroundJobDataSchema
>;