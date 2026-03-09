import type {
  InsertReleaseTrackParams,
  UploadReleaseTracksResponse,
} from "../types/gql/mutations/insertReleaseTracks";
import { makeGqlRequest } from "../utils/makeGqlRequest";

const INSERT_RELEASE_TRACKS_MUTATION = `
  insert_release_tracks(objects: $releaseTracks) {
    returning {
      id
      track_id
      release_id
    }
  }`;

/**
 * Inserts into the release_tracks table
 */
export const insertReleaseTracks = async (
  releaseTracks: InsertReleaseTrackParams[],
  bearerToken: string,
): Promise<UploadReleaseTracksResponse> => {
  const query = `
      mutation CreateTracksAndRelease($releaseTracks: [release_tracks_insert_input!]!) {
        ${INSERT_RELEASE_TRACKS_MUTATION}
      }
    `;

  return await makeGqlRequest(query, { releaseTracks }, { bearerToken });
};
