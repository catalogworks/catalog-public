import type {
  InsertReleaseParams,
  TagParams,
} from "../../types/gql/mutations/insertReleaseAndTracks";
import type { UploadReleaseJobData } from "../../workers/uploadReleaseWorker";
import type { ArweaveResult } from "../upload/arweave";
import type { UpdateReleaseParams } from "../../types/gql/mutations/updateRelease";
import type { InsertReleaseCollaboratorParams } from "../../types/gql/mutations/insertCollaborators";
import { base, baseSepolia } from "viem/chains";

// Determines the publish_date for a release
export const getReleasePublishDate = (
  jobData: UploadReleaseJobData,
  now = new Date(),
) => {
  const { publishDate, releaseDate, releaseVisibility } = jobData;
  if (publishDate) return publishDate; // default to existing publish_date if one exists

  const isHiddenByArtist = releaseVisibility === "Private";
  if (isHiddenByArtist) return undefined; // don't set the publish_date for private releases

  if (releaseDate && new Date(releaseDate) > now) return releaseDate; // set the publish_date to the release_date if it's scheduled

  return now.toISOString(); // otherwise set it to now
};

/**
 * Converts jobData into the release portion of an insertReleaseAndTracks mutation
 * @param jobData - data for a release job
 * @param artworkArweaveResult - the arweave tx id for this release's artwork
 * @param tagParams - mutation ready tags (in id form)
 * @param genre - optional tagId to set the release-wide genre
 * @returns An object that can be used in a single release mutation
 */
export const toReleaseParams = (
  jobData: UploadReleaseJobData,
  artworkArweaveResult: ArweaveResult,
  tagParams: TagParams,
  genre?: string,
  config?: {
    includeCollaborators?: boolean;
  },
): InsertReleaseParams => {
  const releaseParams: InsertReleaseParams = {
    chain_id: jobData.isDev ? baseSepolia.id : base.id,
    creator_id: jobData.userId,
    title: jobData.title,
    description: jobData.description,
    short_url: jobData.shortURL as string, // constructed at start of job
    private_url: jobData.privateURL as string, // constructed at start of job
    artwork_uri: artworkArweaveResult.txId,
    type: jobData.type,
    tags: tagParams,
    label: jobData.label,
    price: jobData.price,
    release_date: jobData.releaseDate,
    publish_date: getReleasePublishDate(jobData),
    is_hidden_by_artist: true, // client sets visibility after signature collection succeeds
    payout_address: jobData.releasePayoutAddress,
    genre,
  };
  if (config?.includeCollaborators) {
    releaseParams.release_collaborators = {
      data: jobData.collaborators.map((collaborator) => ({
        collaborator_id: collaborator.collaboratorId,
        type: collaborator.collaboratorType,
      })),
    };
  }
  return releaseParams;
};

/**
 * Converts jobData into the release collaborators portion of an insertCollaborators mutation
 * @param jobData - data for a release job
 * @param releaseId - releaseId to map to these collaborators
 * @returns An object that can be used in a collaborators mutation
 */
export const toReleaseCollaboratorsParams = (
  jobData: UploadReleaseJobData,
  releaseId: string,
): InsertReleaseCollaboratorParams[] => {
  return jobData.collaborators.map((collaborator) => ({
    collaborator_id: collaborator.collaboratorId.toLowerCase(),
    type: collaborator.collaboratorType,
    release_id: releaseId,
  }));
};

/**
 * Converts jobData into the edit release portion of an updateReleaseCreateTracks mutation
 * @param jobData - data for a release job
 * @param artworkArweaveResult - the arweave tx id for this release's artwork
 * @param tagParams - mutation ready tags (in id form)
 * @param genre - optional tagId to set the release-wide genre
 * @returns An object that can be used in a single release mutation
 */
export const toUpdateReleaseParams = (
  jobData: UploadReleaseJobData,
  artworkArweaveResult: ArweaveResult,
  genre?: string,
): UpdateReleaseParams => {
  return {
    title: jobData.title,
    description: jobData.description,
    short_url: jobData.shortURL as string, // constructed at start of job
    private_url: jobData.privateURL as string, // constructed at start of job
    artwork_uri: artworkArweaveResult.txId,
    type: jobData.type,
    label: jobData.label,
    price: jobData.price,
    release_date: jobData.releaseDate,
    publish_date: getReleasePublishDate(jobData),
    is_hidden_by_artist: true, // client updates this after successful signature
    payout_address: jobData.releasePayoutAddress,
    genre,
  };
};
