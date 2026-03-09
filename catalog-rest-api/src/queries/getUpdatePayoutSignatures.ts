import { makeGqlRequest } from "../utils/makeGqlRequest";

export interface PayoutSignatureData {
  track_id?: string;
  release_id?: string;
  signature: `0x${string}`;
  encoded_data: `0x${string}`;
  nonce: number;
}
interface GetUpdatePayoutSignature {
  update_token_artist_payout_address: PayoutSignatureData[];
  update_album_artist_payout_address: PayoutSignatureData[];
}

export const getUpdatePayoutSignatures = async (
  releaseId: string,
  jwt: string,
) => {
  const query = `
    query GetUpdatePayoutSignatures($id: uuid!) {
      update_album_artist_payout_address(order_by: {nonce: desc}, where: {release_id: {_eq: $id}}) {
        release_id
        signature
        encoded_data
        nonce
      }

      update_token_artist_payout_address(order_by: {nonce: desc},  where: {track: {release: {id: {_eq: $id}}}}) {
        track_id
        signature
        encoded_data
        nonce
      }
    }
  `;

  const resp: GetUpdatePayoutSignature = await makeGqlRequest(
    query,
    {
      id: releaseId,
    },
    {
      bearerToken: jwt,
    },
  );
  return {
    updateAlbumPayoutSignature: resp.update_album_artist_payout_address[0],
    updateTokenPayoutSignatures: resp.update_token_artist_payout_address,
  };
};
