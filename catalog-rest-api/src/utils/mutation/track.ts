import type {
  InsertTrackParams,
  TagParams,
} from "../../types/gql/mutations/insertReleaseAndTracks";
import type { HashedArweaveResult } from "../files/hashUtils";
import type {
  TrackJobData,
  UploadReleaseJobData,
} from "../../workers/uploadReleaseWorker";
import type { ArweaveResult } from "../upload/arweave";
import { base, baseSepolia } from "viem/chains";
import { toTagMutation } from "./tags";
import type { UpdateTrackParams } from "../../types/gql/mutations/updateRelease";
import type {
  EditReleaseJobData,
  EditTrackJobData,
} from "../../workers/editReleaseWorker";
import type { InsertTrackCollaboratorParams } from "../../types/gql/mutations/insertCollaborators";
import type { TagsData } from "../../queries/getAllTagsAndGenresForJob";
import type { Collaborator } from "../../types/validation/uploadJobData";

// Determines the publish_date for a track
export const getTrackPublishDate = (
  track: TrackJobData | EditTrackJobData,
  jobData: UploadReleaseJobData,
  now = new Date(),
) => {
  const { publishDate, releaseDate } = track;
  if (publishDate) return track.publishDate; // default to existing publish_date if one exists

  const isHiddenByArtist = jobData.releaseVisibility === "Private";
  if (isHiddenByArtist) return undefined; // don't set the publish_date for private releases

  if (releaseDate && new Date(releaseDate) > now) return releaseDate; // set the publish_date to the release_date if it's scheduled

  return now.toISOString(); // otherwise set it to now
};

/**
 * Converts release jobData and track-specific data into a mutation object
 * @param jobData - data for a release job
 * @param metadataArweaveResult - the arweave tx id for this track's metadata
 * @param artworkArweaveResult - the arweave tx id for this release's artwork
 * @param track - one track's data from this jobData
 * @returns An object that can be used inside a larger release mutation
 */
export const toInsertTrackParams = (
  jobData: UploadReleaseJobData,
  metadataArweaveResult: HashedArweaveResult,
  artworkArweaveResult: ArweaveResult,
  track: TrackJobData | EditTrackJobData,
  tagParams: TagParams,
): InsertTrackParams => {
  const insertTrackParams: InsertTrackParams = {
    artist_id: jobData.userId,
    slug: track.slug as string,
    short_url: track.shortURL as string,
    title: track.title,
    bpm: track.bpm,
    duration: track.duration,
    nft_content_hash: metadataArweaveResult.sha256_hash,
    mime_type: track.mimeType,
    ipfs_hash_audio: track.arweaveTxIdLosslessAudio,
    arweave_tx_id_compressed_audio: track.arweaveTxIdCompressedAudio,
    arweave_tx_id_artwork: artworkArweaveResult.txId,
    arweave_tx_id_metadata: metadataArweaveResult.txId,
    opted_out_of_cosigns: false,
    version: "catalog-20220222",
    price: track.price,
    payout_address: track.payoutAddress,
    private: jobData.releaseVisibility === "Private",
    release_date: track.releaseDate,
    publish_date: getTrackPublishDate(track, jobData),
    is_playable: !track.buyToPlay,
    tags: tagParams,
    chain_id: jobData.isDev ? baseSepolia.id : base.id, // when we allow base vs baseSepolia, utilize an env var (like we do w/ irys)
    artist_fee: 10, // note: this is likely to be ignored and hard-coded in contract
    collaborators: {
      data: track.collaborators.map((collaborator) => ({
        collaborator_id: collaborator.collaboratorId,
        type: collaborator.collaboratorType,
      })),
    },
  };
  if (jobData.releaseId && (track as EditTrackJobData).order !== undefined) {
    insertTrackParams.release_tracks = {
      data: {
        release_id: jobData.releaseId,
        order: (track as EditTrackJobData).order,
      },
    };
  }
  return insertTrackParams;
};

/**
 * Converts jobData into the tracks portion of an insertReleaseAndTracks mutation
 * @param jobData - data for a release job
 * @param artworkArweaveResult - the arweave tx id for this release's artwork
 * @param metadataArweaveResults - the arweave tx ids for each track's metadata
 * @returns An object that can be used in a single release mutation
 */
export const toBulkInsertTrackParams = (
  jobData: UploadReleaseJobData | EditReleaseJobData,
  artworkArweaveResult: ArweaveResult,
  metadataArweaveResults: HashedArweaveResult[],
  tagsData: TagsData,
): InsertTrackParams[] => {
  const insertTrackParams: InsertTrackParams[] = [];
  for (let i = 0; i < metadataArweaveResults.length; i++) {
    const metadataTxId = metadataArweaveResults[i];
    const track = jobData.tracks[i];
    const insertTrackParam = toInsertTrackParams(
      jobData,
      metadataTxId,
      artworkArweaveResult,
      track as TrackJobData,
      toTagMutation(track.tags, tagsData),
    );
    insertTrackParams.push(insertTrackParam);
  }
  return insertTrackParams;
};

/**
 * Converts jobData into the track collaborators portion of an insertCollaborators mutation
 * @param jobData - data for a release job
 * @param trackIds - trackIds to map to these collaborators
 * @returns An object that can be used in a collaborators mutation
 */
export const toTrackCollaboratorsParams = (
  jobData: UploadReleaseJobData,
  trackIds: string[],
): InsertTrackCollaboratorParams[] => {
  return jobData.tracks.flatMap((track, trackIndex) =>
    track.collaborators.map((collaborator: Collaborator) => ({
      collaborator_id: collaborator.collaboratorId.toLowerCase(),
      type: collaborator.collaboratorType,
      track_id: trackIds[trackIndex],
    })),
  );
};

export const toEditTrackParams = (
  track: EditTrackJobData,
  metadataArweaveResult: HashedArweaveResult,
  artworkArweaveResult: ArweaveResult,
  jobData: UploadReleaseJobData,
): UpdateTrackParams => {
  return {
    short_url: track.shortURL as string,
    slug: track.slug as string,
    title: track.title,
    bpm: track.bpm,
    duration: track.duration,
    nft_content_hash: metadataArweaveResult.sha256_hash,
    mime_type: track.mimeType,
    ipfs_hash_audio: track.arweaveTxIdLosslessAudio, // TODO - rename this schema field to refer to filebase
    arweave_tx_id_compressed_audio: track.arweaveTxIdCompressedAudio,
    arweave_tx_id_artwork: artworkArweaveResult.txId,
    arweave_tx_id_metadata: metadataArweaveResult.txId,
    price: track.price,
    payout_address: track.payoutAddress,
    private: jobData.releaseVisibility === "Private",
    release_date: track.releaseDate,
    publish_date: getTrackPublishDate(track, jobData),
    is_playable: !track.buyToPlay,
  };
};
