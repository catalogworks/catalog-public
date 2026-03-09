import { t } from "elysia";
import type { Static } from "elysia";
import { BearerEncrypted } from "./common";

export const releaseVisibilitySchema = t.Enum({
  Private: "Private",
  Public: "Public",
  Scheduled: "Scheduled",
});

// Note: these schemas are used for both type inference in worker and validation in the API
export const baseCollaboratorSchema = {
  collaboratorId: t.String(),
  collaboratorType: t.String(),
  email: t.Optional(t.String()),
  name: t.Optional(t.String()),
  pictureUri: t.Optional(t.String()),
};

export const editCollaboratorSchema = t.Object({
  ...baseCollaboratorSchema,
  id: t.Optional(t.String()),
});

export const collaboratorSchema = t.Object({
  ...baseCollaboratorSchema,
});

export type Collaborator = Static<typeof collaboratorSchema>;

const BaseTrackSchema = {
  title: t.String(),
  duration: t.Number(),
  mimeType: t.String(),
  bpm: t.Optional(t.Number()),
  arweaveTxIdLosslessAudio: t.String(),
  arweaveTxIdCompressedAudio: t.String(),
  arweaveTxIdMetadata: t.Optional(t.String()),
  contentHash: t.Optional(t.String()),
  tags: t.Array(t.String()),
  price: t.Number(),
  shortURL: t.Optional(t.String()),
  slug: t.Optional(t.String()),
  trackId: t.Optional(t.String()),
  collaborators: t.Array(collaboratorSchema),
  payoutAddress: t.String(),
  releaseDate: t.Optional(t.String()), // Assuming ISO 8601 datetime string
  publishDate: t.Optional(t.String()), // Assuming ISO 8601 datetime string
  buyToPlay: t.Boolean(),
};

export const UploadTrackReleaseJobDataSchema = t.Object(BaseTrackSchema);

export const EditTrackReleaseJobDataSchema = t.Object({
  ...BaseTrackSchema,
  order: t.Number(),
  id: t.Optional(t.String()),
});

const baseReleaseJobDataSchema = {
  userId: t.String(),
  artist: t.String(),
  artworkTxId: t.String(),
  artworkMimeType: t.String(),
  releaseVisibility: releaseVisibilitySchema,
  title: t.String(),
  description: t.Optional(t.String()),
  tags: t.Array(t.String()),
  shortURL: t.Optional(t.String()),
  privateURL: t.Optional(t.String()),
  price: t.Number(),
  label: t.Optional(t.String()),
  genre: t.Optional(t.String()),
  releaseDate: t.Optional(t.String()), // Assuming ISO 8601 datetime string
  publishDate: t.Optional(t.String()), // Assuming ISO 8601 datetime string
  isDev: t.Boolean(),
  tracks: t.Array(UploadTrackReleaseJobDataSchema),
  type: t.String(),
  bearerEncrypted: BearerEncrypted,
  releaseId: t.Optional(t.String()),
  collaborators: t.Array(collaboratorSchema),
  releasePayoutAddress: t.String(),
};

export const UploadReleaseJobDataSchema = t.Object(baseReleaseJobDataSchema);

export const EditReleaseJobDataSchema = t.Object({
  ...baseReleaseJobDataSchema,
  releaseId: t.String(),
  tracks: t.Array(EditTrackReleaseJobDataSchema),
});

export const UploadAudioJobDataSchema = t.Object({
  userId: t.String(),
  audioFilePath: t.Optional(t.String()),
  compressedAudioFilePath: t.String(),
  filebaseKey: t.Optional(t.String()),
  fileName: t.Optional(t.String()),
  isDev: t.Boolean(),
  contentHash: t.String(),
  duration: t.Optional(t.Number()),
  arweaveTxIdLosslessAudio: t.String(),
  arweaveTxIdCompressedAudio: t.String(),
});

export const UploadArtworkJobDataSchema = t.Object({
  userId: t.String(),
  imageFilePath: t.String(),
  imageFileName: t.String(),
  uuid: t.String(),
  artworkMimeType: t.Optional(t.String()),
  artworkTxId: t.Optional(t.String()),
  isDev: t.Boolean(),
});

export const UploadTrackJobDataSchema = t.Object({
  title: t.String(),
  description: t.String(),
  artistFee: t.Union([t.String(), t.Number()]),
  royaltyPayoutAddress: t.String(),
  userId: t.String(),
  projectTitle: t.String(),
  projectNotes: t.String(),
  trackNumber: t.Optional(t.Union([t.String(), t.Number()])),
  tags: t.Optional(t.Array(t.String())),
  optOutOfCosigns: t.Boolean(),
  audioFilePath: t.String(),
  imageFilePath: t.String(),
  compressedAudioFilePath: t.Optional(t.String()),
  compressedImageFilePath: t.Optional(t.String()),
  contentHash: t.Optional(t.String()),
  ipfsHashLosslessAudio: t.Optional(t.String()),
  ipfsHashLosslessImage: t.Optional(t.String()),
  ipfsHashCompressedAudio: t.Optional(t.String()),
  ipfsHashCompressedImage: t.Optional(t.String()),
  duration: t.Optional(t.Number()),
  slug: t.Optional(t.String()),
  short_url: t.Optional(t.String()),
  bearerEncrypted: BearerEncrypted,
  uploadId: t.Optional(t.String()),
  buyToPlay: t.Boolean(),
});

export const JobsForUserIdSchema = t.Array(
  t.Object({
    id: t.String(),
    name: t.String(),
    data: t.Any(),
    opts: t.Any(),
    timestamp: t.Number(),
    attemptsMade: t.Number(),
    progress: t.Union([t.String(), t.Any()]),
    returnvalue: t.Any(),
    stacktrace: t.Array(t.String()),
    status: t.String(),
  }),
);
