import { t } from "elysia";
import type { Static } from "elysia";

export const SetupCRAlbumBodySchema = t.Object({
  releaseId: t.String(),
  uuid: t.String(),
});

export type SetupCRAlbumBody = Static<typeof SetupCRAlbumBodySchema>;
