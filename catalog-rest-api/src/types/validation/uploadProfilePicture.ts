import type { Static } from "elysia";
import { t } from "elysia";
import { BearerEncrypted } from "./common";

export const UploadProfilePictureJobDataSchema = t.Object({
  userId: t.String(),
  invitedUserId: t.Optional(t.String()),
  bearerEncrypted: BearerEncrypted,
  imageFilePath: t.String(),
  imageFileName: t.String(),
  uuid: t.String(),
  pictureURI: t.Optional(t.String()),
});

export type UploadProfilePictureJobData = Static<
  typeof UploadProfilePictureJobDataSchema
>;
