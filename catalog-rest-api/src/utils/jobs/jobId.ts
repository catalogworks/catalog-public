import type { UploadCRArtworkBody } from "../../types/bodies/uploadCRArtwork";
import type { UploadCRAudioBody } from "../../types/bodies/uploadCRAudio";
import type { UploadReleaseBody } from "../../types/bodies/uploadRelease";
import type { UploadTrackBody } from "../../routes/uploadTrack";
import { getHashedObject } from "../files/hashUtils";
import type { UploadBody } from "../../types/bodies/common";

export const getUserIdFromUploadJobId = (jobId: string) => {
  // jobId is in the format: "userId-title-jobHash"
  const userId = jobId.split("-")[0];
  return userId;
};

function sanitizeJobTitle(input: string): string {
  return input
    .trim()
    .replace(/[\W_]+/g, "-")
    .toLowerCase();
}

export const generateJobId = (body: UploadBody, userId: string) => {
  const metadataBody = body as UploadTrackBody | UploadReleaseBody;
  const legacyBody = body as UploadTrackBody;
  const audioBody = body as UploadCRAudioBody;
  const tracksBody = body as UploadReleaseBody;
  const artworkBody = body as UploadCRArtworkBody;

  const jobHash = getHashedObject({
    userId: userId,
    uuid: audioBody.uuid,
    title: metadataBody.title,
    description: metadataBody.description,
    artistFee: legacyBody.artistFee,
    royaltyPayoutAddress: legacyBody.royaltyPayoutAddress,
    projectTitle: legacyBody.projectTitle,
    projectNotes: legacyBody.projectNotes,
    trackNumber: legacyBody.trackNumber,
    tags: metadataBody.tags,
    optOutOfCosigns: legacyBody.optOutOfCosigns,
    tracks: tracksBody.tracks,
    fileName: audioBody.audioFile?.name || artworkBody.imageFile?.name,
    releaseDate: tracksBody.releaseDate,
    releaseVisibility: tracksBody.releaseVisibility,
    artworkURI: tracksBody.artworkTxId,
    collaborators: tracksBody.collaborators,
  });

  const jobTitle = audioBody.uuid ? audioBody.uuid : metadataBody.title;

  const jobId = `${userId.toLowerCase()}-${sanitizeJobTitle(
    jobTitle,
  )}-${jobHash}`;
  return jobId;
};
