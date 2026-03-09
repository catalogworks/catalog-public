import { t } from "elysia";
import type { Static } from "elysia";
import { MAX_FILE_SIZE } from "../../config/fileSize";

export const uploadProfilePictureBodySchema = t.Object({
  uuid: t.String(),
  invitedUserId: t.Optional(t.String()),
  imageFile: t.File({
    maxSize: MAX_FILE_SIZE,
    type: "image",
  }),
});
export type UploadProfilePictureBody = Static<
  typeof uploadProfilePictureBodySchema
>;
