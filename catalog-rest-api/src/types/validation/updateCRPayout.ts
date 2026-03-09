import type { Static } from "elysia";
import { SetupCRAlbumJobDataSchema } from "./setupCRAlbum";

export const UpdateCRPayoutJobDataSchema = SetupCRAlbumJobDataSchema;
export type UpdateCRPayoutJobData = Static<typeof UpdateCRPayoutJobDataSchema>;
