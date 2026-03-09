import type { CatalogSchemaVersion } from "../../metadataSchemas";

export interface TagParams {
  data: {
    tag_id: string;
  }[];
}

export interface InsertReleaseParams {
  creator_id: string;
  chain_id: number;
  title: string;
  description?: string;
  type: string;
  release_date?: string; // Assuming ISO 8601 datetime string
  publish_date?: string; // Assuming ISO 8601 datetime string
  short_url: string;
  private_url?: string;
  artwork_uri: string;
  tags?: TagParams;
  price: number;
  label?: string;
  genre?: string;
  is_hidden_by_artist?: boolean;
  payout_address: string;
  release_collaborators?: {
    data: {
      collaborator_id: string;
      type: string;
    }[];
  };
}

export interface InsertTrackParams {
  artist_id: string;
  artist_fee: number;
  title: string;
  duration: number;
  slug: string;
  short_url: string;
  ipfs_hash_audio: string;
  arweave_tx_id_artwork: string;
  arweave_tx_id_compressed_audio: string;
  arweave_tx_id_metadata: string;
  mime_type: string;
  nft_content_hash: string;
  track_number?: number;
  tags?: TagParams;
  bpm?: number;
  opted_out_of_cosigns: boolean;
  is_playable: boolean;
  version: CatalogSchemaVersion;
  private: boolean;
  release_date?: string; // Assuming ISO 8601 datetime string
  publish_date?: string; // Assuming ISO 8601 datetime string
  chain_id: number;
  price: number;
  payout_address: string;
  collaborators: {
    data: {
      collaborator_id: string;
      type: string;
    }[];
  };
  release_tracks?: {
    data: {
      release_id: string;
      order: number;
    };
  };
}

export type UploadReleaseAndTracksResponse = {
  insert_releases_one: {
    id: string;
  };
  insert_tracks: {
    returning: {
      id: string;
      created_at: string; // Assuming ISO 8601 datetime string
      updated_at: string; // Assuming ISO 8601 datetime string
    }[];
  };
};
