import { makeGqlRequest } from "../utils/makeGqlRequest";

export interface GetArweaveDataForTracks {
  tracks: {
    id: string;
    arweave_tx_id_metadata: string;
  }[];
}

export const getArweaveReferencesForTracks = async (
  trackIds: string[],
): Promise<GetArweaveDataForTracks> => {
  const query = `
    query GetTracksWithSignatures($ids: [uuid!]!) {
      tracks(where: {id: {_in: $ids}}) {
        id
        arweave_tx_id_metadata
      }
    }
  `;

  const resp: GetArweaveDataForTracks = await makeGqlRequest(query, {
    ids: trackIds,
  });
  return resp;
};
