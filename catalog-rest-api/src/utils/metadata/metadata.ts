import type { CatalogSchemaVersion } from "../../types/metadataSchemas";
import type { MimeTypes } from "../../types/mimeTypes";
import type {
  TrackJobData,
  UploadReleaseJobData,
} from "../../workers/uploadReleaseWorker";
import { constructExternalURL } from "../slug/slug";

interface Artwork {
  uri: string;
  mimeType: string;
}

export interface TrackMetadata {
  artist: string;
  title: string;
  description: string;
  trackNumber: number;
  animation_url: string;
  losslessAudio: string;
  image: string;
  artwork: Artwork;
  duration: number;
  name: `${string} - ${string}`;
  mimeType: MimeTypes;
  version: CatalogSchemaVersion;
  external_url: string;
  recordLabel?: string;
}

/**
 * builds a track metadata (conforming to catalog-20220222 schema)
 * @param jobData - data for a release job
 * @param track - job data for a single track
 * @param artworkArweaveTxId - arweave tx. id for release artwork
 * @param artworkMimeType - mimetype of the release artwork
 * @param trackNumber - the track number of the track within the release
 * @returns the constructed track metadata (ready for arweave)
 */
export const constructTrackMetadata = (
  jobData: UploadReleaseJobData,
  track: TrackJobData,
  artworkArweaveTxId: string,
  artworkMimeType: MimeTypes,
  trackNumber: number,
): TrackMetadata => {
  // since tracks share their release's artwork, we build it once here
  const artwork: Artwork = {
    uri: artworkArweaveTxId,
    mimeType: artworkMimeType,
  };
  return {
    artist: jobData.artist,
    trackNumber,
    title: track.title,
    description: jobData.description || "",
    animation_url: track.arweaveTxIdCompressedAudio,
    mimeType: track.mimeType as MimeTypes,
    artwork,
    image: artworkArweaveTxId,
    duration: track.duration,
    losslessAudio:
      track.arweaveTxIdLosslessAudio.startsWith("ar://") ||
      track.arweaveTxIdLosslessAudio.startsWith("ipfs://")
        ? track.arweaveTxIdLosslessAudio
        : `ipfs://${track.arweaveTxIdLosslessAudio}`,
    name: `${jobData.title} - ${track.title}`,
    version: "catalog-20220222",
    recordLabel: jobData.label,
    external_url: constructExternalURL(track.shortURL as string),
  };
};

/**
 * builds all tracks metadata for a release (conforming to catalog-20220222 schema)
 * @param jobData - data for a release job
 * @param artworkArweaveTxId - arweave tx. id for release artwork
 * @param artworkMimeType - mimetype of the release artwork
 * @returns the constructed track metadatas (ready for arweave)
 */
export const constructTrackMetadatas = (
  jobData: UploadReleaseJobData,
  artworkArweaveTxId: string,
  artworkMimeType: MimeTypes,
): TrackMetadata[] => {
  const metadatas: TrackMetadata[] = jobData.tracks.map((track, i) =>
    constructTrackMetadata(
      jobData,
      track,
      artworkArweaveTxId,
      artworkMimeType,
      i + 1, // trackNumber
    ),
  );
  return metadatas;
};
