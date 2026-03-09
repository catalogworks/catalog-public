import type { Static } from "elysia";
import { SetupCRAlbumBodySchema } from "./setupCRAlbum";

export const UpdateCRPayoutAddressBodySchema = SetupCRAlbumBodySchema;
export type UpdateCRPayoutAddressBody = Static<
  typeof UpdateCRPayoutAddressBodySchema
>;
