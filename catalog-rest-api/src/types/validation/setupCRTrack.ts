import type { Static } from "elysia";
import { t } from "elysia";
import { BearerEncrypted } from "./common";

export const SetupCRTrackJobDataSchema = t.Object({
  userId: t.String(),
  trackId: t.String(),
  uuid: t.String(),
  bearerEncrypted: t.Optional(BearerEncrypted),
});

export type SetupCRTrackJobData = Static<typeof SetupCRTrackJobDataSchema>;
