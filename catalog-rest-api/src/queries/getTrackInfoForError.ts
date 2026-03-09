import type { GetTrackInfoForErrorResponse } from "../types/gql/queries/getTrackInfoForError";
import { makeGqlRequest } from "../utils/makeGqlRequest";

export const getTrackInfoForError = async (
  trackId: string,
  bearerToken?: string,
  isAdmin?: boolean,
) => {
  const query = `
      query GetTrackInfoForError($trackId: uuid!) {
        tracks_by_pk(id: $trackId) {
          title
          short_url
          release {
            title
            short_url
          }
          artist {
            handle
            name
          }
        }
      }
    `;

  const data: GetTrackInfoForErrorResponse = await makeGqlRequest(
    query,
    {
      trackId,
    },
    isAdmin ? { isAdmin: true } : { bearerToken },
  );
  return data.tracks_by_pk;
};
