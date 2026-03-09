import type { Static } from "elysia";
import { t } from "elysia";
import { BearerEncrypted } from "./common";

export const UploadProfileHeaderJobDataSchema = t.Object({
  userId: t.String(),
  bearerEncrypted: BearerEncrypted,
  imageFilePath: t.String(),
  imageFileName: t.String(),
  uuid: t.String(),
  pictureURI: t.Optional(t.String()),
  invitedUserId: t.Optional(t.String()),
});

export type UploadProfileHeaderJobData = Static<
  typeof UploadProfileHeaderJobDataSchema
>;
