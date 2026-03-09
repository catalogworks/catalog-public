import type {
  ReleaseTagParams,
  TrackTagParams,
  UpdateReleaseParams,
  UpdateTrackParams,
} from "../../types/gql/mutations/updateRelease";
import type {
  InsertReleaseCollaboratorParams,
  InsertTrackCollaboratorParams,
} from "../../types/gql/mutations/insertCollaborators";
import type { InsertReleaseTrackParams } from "../../types/gql/mutations/insertReleaseTracks";
import type { EditedTrack } from "./prepareAndConstructUpdateRelease";
import type { InsertTrackParams } from "../../types/gql/mutations/insertReleaseAndTracks";
import type { UpdateArchivedTrackParams } from "../../types/gql/mutations/updateArchivedTracks";

export interface UpdateReleaseArguments {
  releaseId: string;
  release: UpdateReleaseParams;
  newTracks: InsertTrackParams[];
  editedTracks: EditedTrack[];
  releaseTags: ReleaseTagParams[];
  trackTags: TrackTagParams[];
  releaseCollaborators: InsertReleaseCollaboratorParams[];
  editedTrackCollaborators: InsertTrackCollaboratorParams[];
  updatedReleaseTracks: InsertReleaseTrackParams[];
  archivedTracks: UpdateArchivedTrackParams[];
}

/**
 * Generates the set of track mutations necessary to update all the associated tracks
 * @param editedTracks - the tracks to be updated
 * @param trackIdVarNames - the names of the trackId variables
 * @param trackDataVarNames - the names of the trackData variables
 * @returns the set of track mutations as a string that can be injected into the bulk mutation
 */
const generateUpdateTracksMutations = (
  editedTracks: EditedTrack[],
  trackIdVarNames: string[],
  trackDataVarNames: string[],
): string => {
  // each edited track will have it's own mutation within the bulk mutation
  // requires a unique trackId and trackData object, which are passed as
  // arguments to the mutation
  return editedTracks
    .map(
      (
        _track,
        i,
      ) => `updateTrack${i}: update_tracks_by_pk(pk_columns: {id: $${trackIdVarNames[i]}}, _set: $${trackDataVarNames[i]}) {
    id
    title
    description
    price
  }`,
    )
    .join("\n");
};

/**
 * Dynamically generates unique mutation variables for both the trackIds being edited
 * along with their corresponding track data to be mutated
 */
const generateTrackMutationVariables = (editedTracks: EditedTrack[]) => {
  const trackIdVarNames = editedTracks.map((_track, i) => `trackId${i + 1}`);
  const trackDataVarNames = editedTracks.map(
    (_track, i) => `editedTrack${i + 1}`,
  );
  return {
    ids: {
      names: trackIdVarNames,
      args: trackIdVarNames.map((name) => `$${name}: uuid!`).join(","),
    },
    updates: {
      names: trackDataVarNames,
      args: trackDataVarNames
        .map((name) => `$${name} : tracks_set_input!`)
        .join(", "),
    },
  };
};

type AdditionalMutationVariables = {
  [key: string]: string | UpdateTrackParams;
};

const generateAdditionalMutationData = (
  releaseId: string,
  release: UpdateReleaseParams,
  tracks: InsertTrackParams[],
  editedTracks: EditedTrack[],
  tags: ReleaseTagParams[],
  editedTrackTags: TrackTagParams[],
  releaseCollaborators: InsertReleaseCollaboratorParams[],
  editedTrackCollaborators: InsertTrackCollaboratorParams[],
  updatedReleaseTracks: InsertReleaseTrackParams[],
  archivedTracks: UpdateArchivedTrackParams[],
) => {
  const { ids, updates } = generateTrackMutationVariables(editedTracks);

  // conditionally add archived track mutation args (if needed)
  const archivedMutationArgs = archivedTracks[0]?.archived_album_id
    ? "$archivedTrackIds: [uuid!]!, $archivedAlbumId: String!"
    : "";

  const mutationArgs = `${archivedMutationArgs} ${updates.args}, ${ids.args}, $releaseId: uuid!, $tags: [release_tags_insert_input!]!, $release: releases_set_input!, $tracks: [tracks_insert_input!]!, $editedTrackTags: [tracks_tags_insert_input!]!, $trackIds: [uuid!]!, $releaseCollaborators: [release_collaborators_insert_input!]!, $trackCollaborators: [collaborators_insert_input!]!, $releaseTracks: [release_tracks_insert_input!]!`;

  const commonMutationVariables = {
    tracks,
    release,
    tags,
    releaseId,
    editedTrackTags,
    trackIds: editedTracks.map((x) => x.trackId),
    releaseCollaborators,
    trackCollaborators: editedTrackCollaborators,
    releaseTracks: updatedReleaseTracks,
  };

  // conditionally add archived track mutation variables (if needed)
  const baseMutationVariables = archivedTracks[0]?.archived_album_id
    ? {
        ...commonMutationVariables,
        archivedAlbumId: archivedTracks[0].archived_album_id,
        archivedTrackIds: archivedTracks.map((x) => x.id),
      }
    : commonMutationVariables;

  // the query needs individual variables for each edited track (an id variable and
  // the tracks_insert_input variable)
  // these are generated dynamically based on the number of edited tracks
  const mutationVariables = editedTracks.reduce<AdditionalMutationVariables>(
    (acc, editedTrack, i) => {
      acc[updates.names[i]] = editedTrack.updateTrackParams;
      acc[ids.names[i]] = editedTrack.trackId;
      return acc;
    },
    {},
  );

  return {
    mutationArgs,
    mutationVariables: { ...mutationVariables, ...baseMutationVariables },
    updateTracksMutations: generateUpdateTracksMutations(
      editedTracks,
      ids.names,
      updates.names,
    ),
  };
};

/**
 * Generates the mutation string for updating a release and its tracks
 */
const constructMutationQueryString = (
  mutationArgs: string,
  updateTracksMutations: string,
  archivedTracks: UpdateArchivedTrackParams[],
) => {
  // conditionally add archived tracks mutation (if needed)
  const archivedMutation = !archivedTracks[0]?.archived_album_id
    ? ""
    : `
   update_tracks(
    where: { id: { _in: $archivedTrackIds } },
    _set: { archived_album_id: $archivedAlbumId }
  ) {
    affected_rows
    returning {
      id
      archived_album_id
    }
  }`;

  return `
mutation UpdateReleaseAndTracks(${mutationArgs}) {

${archivedMutation}

  delete_release_tracks(where: {release_id: {_eq: $releaseId}}) {
    affected_rows
  }

  delete_collaborators(where: { track_id: { _in: $trackIds } }) {
    affected_rows
  }

  delete_release_collaborators(where: { release_id: { _eq: $releaseId }}) {
    affected_rows
  }

  delete_tracks_tags(where: {track_id: {_in: $trackIds}}) {
    affected_rows
  }

  delete_release_tags(where: {release_id: {_eq: $releaseId}}) {
    affected_rows
  }

  update_releases_by_pk(
    pk_columns: { id: $releaseId },
    _set: $release
  ) {
     id
  }

  ${updateTracksMutations}

  insert_tracks(objects: $tracks) {
    returning {
      id
    }
  }

  insert_release_tags(objects: $tags) {
    affected_rows
  }

  insert_tracks_tags(objects: $editedTrackTags) {
    affected_rows
  }

  insert_release_collaborators(objects: $releaseCollaborators) {
    affected_rows
  }

  insert_collaborators(objects: $trackCollaborators) {
    affected_rows
  }

  insert_release_tracks(objects: $releaseTracks) {
    affected_rows
  }
}`;
};

export const constructFullUpdateReleaseMutation = ({
  releaseId,
  release,
  newTracks, // includes release_tracks, collaborators, and tags
  editedTracks,
  releaseTags,
  trackTags,
  releaseCollaborators,
  editedTrackCollaborators,
  updatedReleaseTracks,
  archivedTracks,
}: UpdateReleaseArguments) => {
  const { mutationArgs, updateTracksMutations, mutationVariables } =
    generateAdditionalMutationData(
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
    );

  const mutation = constructMutationQueryString(
    mutationArgs,
    updateTracksMutations,
    archivedTracks,
  );
  return { mutation, mutationVariables };
};
