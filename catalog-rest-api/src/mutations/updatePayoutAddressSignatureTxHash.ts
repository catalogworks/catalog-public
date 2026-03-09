// Utils
import { makeGqlRequest } from "../utils/makeGqlRequest";

export interface UpdateTokenArtistPayoutTransactionHash {
  signature: string;
  nonce: number;
  encoded_data: string;
  track_id: string;
  transaction_hash: string;
}

export interface UpdateAlbumArtistPayoutTransactionHash {
  signature: string;
  nonce: number;
  encoded_data: string;
  release_id: string;
  transaction_hash: string;
}

export const updatePayoutAddressSignatureTxHash = async (
  updateAlbumPayout: UpdateAlbumArtistPayoutTransactionHash[],
  updateTokenPayout: UpdateTokenArtistPayoutTransactionHash[],
  jwt: string,
) => {
  const mutation = `
mutation UpdatePayoutAddressTransactionHash($updateTokenPayout: [update_token_artist_payout_address_insert_input!]!, $updateAlbumPayout: [update_album_artist_payout_address_insert_input!]!) {
    insert_update_token_artist_payout_address(objects: $updateTokenPayout, on_conflict: {
        constraint: update_token_artist_payout_address_pkey
        update_columns: [transaction_hash]
      }) {
      affected_rows
    }

    insert_update_album_artist_payout_address(objects: $updateAlbumPayout, on_conflict: {
        constraint: update_album_artist_payout_address_pkey
        update_columns: [transaction_hash]
      }) {
      affected_rows
    }
  }
`;
  return await makeGqlRequest(
    mutation,
    { updateAlbumPayout, updateTokenPayout },
    { bearerToken: jwt },
  );
};
