// Utils
import type { CatalogSchemaVersion } from "../types/metadataSchemas";
import { makeGqlRequest } from "../utils/makeGqlRequest";

export interface UpdateTrackTokenId {
  nft_id: string;
  contract_address: string;
  id: string;
  artist_id: string;
  artist_fee: number;
  title: string;
  duration: number;
  slug: string;
  short_url: string;
  ipfs_hash_audio: string | null;
  arweave_tx_id_artwork: string;
  arweave_tx_id_lossless_audio: string | null;
  arweave_tx_id_compressed_audio: string;
  arweave_tx_id_metadata: string;
  mime_type: string;
  version: CatalogSchemaVersion;
  chain_id: number;
  payout_address: string;
}

export const updateTrackTokenIds = async (updates: UpdateTrackTokenId[]) => {
  const mutation = `
mutation UpdateTrackTokenIds($updates: [tracks_insert_input!]!) {
    insert_tracks(objects: $updates, on_conflict: {
        constraint: tracks_pkey,
        update_columns: [nft_id, contract_address]
      }) {
      affected_rows
    }
  }
`;
  return await makeGqlRequest(mutation, { updates }, { isAdmin: true });
};
