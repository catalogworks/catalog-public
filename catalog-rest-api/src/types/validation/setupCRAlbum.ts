import type { Static } from "elysia";
import { t } from "elysia";
import { BearerEncrypted } from "./common";

export const SetupCRAlbumJobDataSchema = t.Object({
  userId: t.String(),
  releaseId: t.String(),
  albumId: t.Optional(t.String()),
  uuid: t.String(),
  bearerEncrypted: t.Optional(BearerEncrypted),
});

export type SetupCRAlbumJobData = Static<typeof SetupCRAlbumJobDataSchema>;
