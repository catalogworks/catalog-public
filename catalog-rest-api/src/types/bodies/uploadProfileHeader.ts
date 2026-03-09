import { t } from "elysia";
import type { Static } from "elysia";
import { MAX_PROFILE_HEADER_SIZE } from "../../config/fileSize";

export const uploadProfileHeaderBodySchema = t.Object({
  uuid: t.String(),
  invitedUserId: t.Optional(t.String()),
  imageFile: t.File({
    maxSize: MAX_PROFILE_HEADER_SIZE,
    type: "image",
  }),
});

export type UploadProfileHeaderBody = Static<
  typeof uploadProfileHeaderBodySchema
>;
