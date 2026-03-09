import {
  collaboratorSchema,
  releaseVisibilitySchema,
} from "../validation/uploadJobData";
import type { Static } from "elysia";
import { t } from "elysia";
import { trackBodySchema } from "./track";
import { chainsSchema } from "../validation/chains";

export const uploadReleaseBodySchema = t.Object({
  title: t.String(),
  description: t.String(),
  type: t.Enum({
    Single: "Single",
    EP: "EP",
    Album: "Album",
    Compilation: "Compilation",
  }),
  tags: t.Union([t.String(), t.Array(t.String())]),
  artworkTxId: t.String(),
  artworkMimeType: t.String(),
  publishDate: t.Optional(t.String()), // Assuming ISO 8601 datetime string
  releaseDate: t.Optional(t.String()), // Assuming ISO 8601 datetime string
  releaseVisibility: releaseVisibilitySchema,
  price: t.Number(),
  label: t.Optional(t.String()),
  genre: t.Optional(t.String()),
  collaborators: t.Union([t.String(), t.Array(collaboratorSchema)]),
  tracks: t.Union([t.String(), t.Array(trackBodySchema)]),
  releasePayoutAddress: t.Optional(t.String()),
  chainId: t.Union([t.String(), chainsSchema]),
});

export type UploadReleaseBody = Static<typeof uploadReleaseBodySchema>;

export type ReleaseVisiblity = UploadReleaseBody["releaseVisibility"];
