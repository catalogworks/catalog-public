import type {
  InsertReleaseParams,
  InsertTrackParams,
  UploadReleaseAndTracksResponse,
} from "../types/gql/mutations/insertReleaseAndTracks";
import { makeGqlRequest } from "../utils/makeGqlRequest";

/**
 * Inserts a new release and creates new tracks rows in the database.
 * Used in our /uploadRelease endpoint.
 */
export const insertReleaseAndTracks = async (
  release: InsertReleaseParams,
  tracks: InsertTrackParams[],
  bearerToken: string,
): Promise<UploadReleaseAndTracksResponse> => {
  const query = `
      mutation CreateTracksAndRelease($release: releases_insert_input!, $tracks: [tracks_insert_input!]!) {
        insert_releases_one(object: $release) {
          id
        }
        insert_tracks(objects: $tracks) {
          returning {
            id
            created_at
            updated_at
          }
        }
      }
    `;

  return await makeGqlRequest(query, { tracks, release }, { bearerToken });
};
