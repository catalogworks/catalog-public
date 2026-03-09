import { makeGqlRequest, type QueryArgs } from "../utils/makeGqlRequest";
import type { SignatureData } from "./getTrackDataForId";

interface GetAlbumMintConfiguration {
  album_mint_configurations: SignatureData[];
}

export const getAlbumMintConfiguration = async (
  releaseId: string,
  queryArgs: QueryArgs,
): Promise<SignatureData | null> => {
  const query = `
    query GetAlbumConfigs($id: uuid!) {
      album_mint_configurations(where: {release_id: {_eq: $id}}) {
        signature
        signed_token_data
        transaction_id
      }
    }
  `;

  const resp: GetAlbumMintConfiguration = await makeGqlRequest(
    query,
    {
      id: releaseId,
    },
    queryArgs,
  );
  return resp.album_mint_configurations[0] || null;
};
