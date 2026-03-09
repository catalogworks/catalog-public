import { makeGqlRequest } from "../utils/makeGqlRequest";

export const updateTrackTokenId = async (
  trackId: string,
  tokenId: string,
  contractAddress: string,
) => {
  const mutation = `
  mutation UpdateTrackTokenId($trackId: uuid!, $tokenId: String!, $contractAddress: String!) {
    update_tracks(where: { id: { _eq: $trackId} }, _set: { nft_id: $tokenId, contract_address: $contractAddress}) {
      affected_rows
    }
  }
`;

  return await makeGqlRequest(
    mutation,
    { trackId, tokenId, contractAddress },
    { isAdmin: true },
  );
};
