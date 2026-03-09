import type { GetArchivedTracksResponse } from "../types/gql/queries/getArchivedTracks";
import { makeGqlRequest } from "../utils/makeGqlRequest";

export const getArchivedTracks = async (
  releaseId: string,
  trackIds: string[],
  bearerToken?: string,
  isAdmin?: boolean,
) => {
  const query = `
query GetArchivedTracks($releaseId: uuid!, $trackIds: [uuid!]) {
  releases_by_pk(id: $releaseId) {
    album_id
    tracks(where: {_and: [{track: {nft_id: {_is_null: false}}}, {track: {id: {_nin: $trackIds}}}]}) {
      track {
        id
      }
    }
  }
}
    `;

  const data: GetArchivedTracksResponse = await makeGqlRequest(
    query,
    {
      releaseId,
      trackIds,
    },
    isAdmin ? { isAdmin: true } : { bearerToken },
  );
  return data.releases_by_pk;
};
