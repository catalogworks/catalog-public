import { t } from "elysia";
import type { Static } from "elysia";

export const SetupCRTrackBodySchema = t.Object({
  trackId: t.String(),
  uuid: t.String(),
});

export type SetupCRTrackBody = Static<typeof SetupCRTrackBodySchema>;
