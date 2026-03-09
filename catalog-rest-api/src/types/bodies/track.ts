import { t } from "elysia";
import { collaboratorSchema } from "../validation/uploadJobData";

const trackBody = {
  title: t.String(),
  duration: t.Number(),
  arweaveTxIdLosslessAudio: t.String(),
  arweaveTxIdCompressedAudio: t.String(),
  mimeType: t.String(),
  bpm: t.Optional(t.Number()),
  tags: t.Array(t.String()),
  price: t.Number(),
  buyToPlay: t.Boolean(),
  collaborators: t.Array(collaboratorSchema),
  payoutAddress: t.Optional(t.String()),
  releaseDate: t.Optional(t.String()),
  publishDate: t.Optional(t.String()),
};

const editTrackBody = {
  ...trackBody,
  id: t.Optional(t.String()),
  order: t.Number(),
};

export const trackBodySchema = t.Object(trackBody);
export const editTrackBodySchema = t.Object(editTrackBody);
