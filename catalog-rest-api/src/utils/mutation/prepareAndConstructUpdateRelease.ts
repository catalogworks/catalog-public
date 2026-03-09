import type { UpdateReleaseArguments } from "./constructMutation";
import type { InsertTrackCollaboratorParams } from "../../types/gql/mutations/insertCollaborators";
import type { InsertReleaseTrackParams } from "../../types/gql/mutations/insertReleaseTracks";
import type {
  TrackTagParams,
  UpdateTrackParams,
} from "../../types/gql/mutations/updateRelease";
import type {
  EditReleaseJobData,
  EditTrackJobData,
} from "../../workers/editReleaseWorker";
import type { ImageUploadResult } from "../../workers/uploadReleaseWorker";
import type { TagsData } from "../../queries/getAllTagsAndGenresForJob";
import type { HashedArweaveResult } from "../files/hashUtils";
import { toReleaseCollaboratorsParams, toUpdateReleaseParams } from "./release";
import {
  toEditReleaseTagsParams,
  toEditTrackTagsParams,
  toGenreMutation,
} from "./tags";
import { toBulkInsertTrackParams, toEditTrackParams } from "./track";
import type { InsertTrackParams } from "../../types/gql/mutations/insertReleaseAndTracks";
import type { UpdateArchivedTrackParams } from "../../types/gql/mutations/updateArchivedTracks";

export interface EditedTrack {
  trackId: string;
  tags: TrackTagParams[];
  updateTrackParams: UpdateTrackParams;
  collaborators: InsertTrackCollaboratorParams[];
}

interface EditMutations {
  editedTracks: EditedTrack[];
  newTracks: InsertTrackParams[];
}

/**
 * Generates edit and insert track mutations based on the provided job data and Arweave results.
 * Tracks that have no id are considered "new", while ones with an existing id are considered "edited".
 *
 * @param {EditReleaseJobData} jobData - The job data containing tracks to be edited or inserted.
 * @param {HashedArweaveResult[]} metadataArweaveResults - Array of metadata results from Arweave.
 * @param {ImageUploadResult} artworkArweaveResult - The result of the artwork upload to Arweave.
 * @param {TagsData} tagsData - the tag ids for all tags/genres in the job
 *
 * @returns {EditMutations} An object containing arrays of edit and insert track mutation params.
 */
const prepareTrackMutationParams = (
  jobData: EditReleaseJobData,
  metadataArweaveResults: HashedArweaveResult[],
  artworkArweaveResult: ImageUploadResult,
  tagsData: TagsData,
): EditMutations => {
  const newMetadataArweaveResults: HashedArweaveResult[] = [];
  const editedTracks: EditedTrack[] = [];

  // go through each track in job, and determine whether it's an edit or insert
  for (let i = 0; i < jobData.tracks.length; i++) {
    const metadataArweaveResult = metadataArweaveResults[i];
    const track: EditTrackJobData = jobData.tracks[i];
    if (track.id) {
      editedTracks.push({
        trackId: track.id,
        tags: toEditTrackTagsParams(track, tagsData),
        updateTrackParams: toEditTrackParams(
          track,
          metadataArweaveResult,
          artworkArweaveResult,
          jobData,
        ),
        collaborators: track.collaborators.map((collaborator) => ({
          collaborator_id: collaborator.collaboratorId.toLowerCase(),
          type: collaborator.collaboratorType,
          track_id: track.id as string,
        })),
      });
    } else {
      newMetadataArweaveResults.push(metadataArweaveResult);
    }
  }

  const newTracks: InsertTrackParams[] = toBulkInsertTrackParams(
    {
      ...jobData,
      tracks: jobData.tracks.filter((track: EditTrackJobData) => !track.id),
    },
    artworkArweaveResult,
    newMetadataArweaveResults,
    tagsData,
  );

  return {
    newTracks,
    editedTracks,
  };
};

/**
 * Helper for constructing the InsertReleaseTrackParams objects (for the release_tracks table)
 * for a edited release.
 */
const constructReleaseTracksMutationParams = (
  jobData: EditReleaseJobData,
  releaseId: string,
): InsertReleaseTrackParams[] => {
  // tracks not included are considered "deleted", in that, they are not included
  // in the release.
  // note: their row in the "tracks" table will still exist, only unlinked to any release
  const updatedReleaseTracks: InsertReleaseTrackParams[] = [];
  for (const track of jobData.tracks) {
    const { id, order } = track;
    if (id) {
      updatedReleaseTracks.push({
        release_id: releaseId,
        track_id: id,
        order: order,
      });
    }
  }
  return updatedReleaseTracks;
};

/**
 * Helper for constructing the arguments for the updateRelease mutation
 */
const constructUpdateReleaseMutationArguments = (
  jobData: EditReleaseJobData,
  artworkArweaveResult: ImageUploadResult,
  newTracks: InsertTrackParams[],
  editedTracks: EditedTrack[],
  tagsData: TagsData,
  archivedTracks: UpdateArchivedTrackParams[],
): UpdateReleaseArguments => {
  const releaseId = jobData.releaseId;

  // construct the main release details
  const release = toUpdateReleaseParams(
    jobData,
    artworkArweaveResult,
    toGenreMutation(tagsData, jobData.genre),
  );

  // edited collaborators (collaborators for new tracks are already embedded in the InsertTrackParams)
  const releaseCollaborators = toReleaseCollaboratorsParams(jobData, releaseId);
  const editedTrackCollaborators = editedTracks.flatMap((x) => x.collaborators);

  // edited release_tracks data (release_tracks for new tracks are already embedded in
  // the InsertTrackParams)
  const updatedReleaseTracks: InsertReleaseTrackParams[] =
    constructReleaseTracksMutationParams(jobData, releaseId);

  // edited tags (tags for new tracks are already embedded in the InsertTrackParams)
  const releaseTags = toEditReleaseTagsParams(jobData, tagsData);
  const trackTags: TrackTagParams[] = editedTracks.flatMap(
    (track) => track.tags,
  );

  // this data can be handed off directly to our mutation executor
  return {
    releaseId,
    release,
    newTracks,
    editedTracks,
    releaseTags,
    trackTags,
    releaseCollaborators,
    editedTrackCollaborators,
    updatedReleaseTracks,
    archivedTracks,
  };
};

/**
 * Prepares and constructs the arguments for the updateRelease mutation for a given job
 */
export const prepareAndConstructUpdateRelease = (
  jobData: EditReleaseJobData,
  metadataArweaveResults: HashedArweaveResult[],
  artworkArweaveResult: ImageUploadResult,
  tagsData: TagsData,
  archivedTracks: UpdateArchivedTrackParams[],
): UpdateReleaseArguments => {
  // determine what tracks are new vs. edited, and attach the appropriate arweave data.
  const { newTracks, editedTracks } = prepareTrackMutationParams(
    jobData,
    metadataArweaveResults,
    artworkArweaveResult,
    tagsData,
  );

  return constructUpdateReleaseMutationArguments(
    jobData,
    artworkArweaveResult,
    newTracks,
    editedTracks,
    tagsData,
    archivedTracks,
  );
};
