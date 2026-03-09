import { collaboratorSchema } from "../validation/uploadJobData";
import type { Static } from "elysia";
import { t } from "elysia";
import { editTrackBodySchema } from "./track";
import { chainsSchema } from "../validation/chains";

export const editReleaseBodySchema = t.Object({
  releaseId: t.String(),
  title: t.String(),
  description: t.Optional(t.String()),
  type: t.Enum({
    Single: "Single",
    EP: "EP",
    Album: "Album",
    Compilation: "Compilation",
  }),
  tags: t.Union([t.String(), t.Array(t.String())]),
  artworkTxId: t.String(),
  artworkMimeType: t.String(),
  releaseDate: t.Optional(t.String()), // Assuming ISO 8601 datetime string
  publishDate: t.Optional(t.String()), // Assuming ISO 8601 datetime string
  releaseVisibility: t.Enum({ Private: "Private", Public: "Public" }),
  price: t.Number(),
  label: t.Optional(t.String()),
  genre: t.Optional(t.String()),
  collaborators: t.Union([t.String(), t.Array(collaboratorSchema)]),
  tracks: t.Union([t.String(), t.Array(editTrackBodySchema)]),
  releasePayoutAddress: t.Optional(t.String()),
  chainId: t.Union([t.String(), chainsSchema]),
});

export type EditReleaseBody = Static<typeof editReleaseBodySchema>;
