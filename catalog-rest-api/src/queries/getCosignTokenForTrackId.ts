import type { GetCosignTokenForTrackIdResponse } from "../types/gql/queries/getCosignTokenForTrackId";
import { makeGqlRequest } from "../utils/makeGqlRequest";

export interface CosignTokenForTrackId {
  token_id?: string | number;
  contract_address?: `0x${string}`;
}

export const getCosignTokenForTrackId = async (
  trackId: string,
  chainId: number,
): Promise<CosignTokenForTrackId> => {
  const query = `
    query getCosignTokenForTrackId($trackId: uuid!, $chainId: squidward_numeric!) {
  tracks(where: {id: {_eq: $trackId}}) {
    token {
      cosign_tokens(where: {chain_id: {_eq: $chainId}}){
        token_id
        cosign_contract_address
      }
    }
  }
}
    `;

  const data: GetCosignTokenForTrackIdResponse = await makeGqlRequest(
    query,
    {
      trackId,
      chainId,
    },
    {
      isAdmin: true,
    },
  );

  return {
    token_id: data.tracks[0].token[0].cosign_tokens[0].token_id,
    contract_address: data.tracks[0].token[0].cosign_tokens[0]
      .cosign_contract_address as `0x${string}`,
  };
};
