export interface TrackTagParams {
  track_id: string;
  tag_id: string;
}

export interface UpdateTrackParams {
  title: string;
  duration: number;
  slug: string;
  short_url: string;
  arweave_tx_id_artwork: string;
  ipfs_hash_audio: string;
  arweave_tx_id_compressed_audio: string;
  arweave_tx_id_metadata: string;
  mime_type: string;
  nft_content_hash: string;
  track_number?: number;
  bpm?: number;
  price: number;
  payout_address: string;
  private: boolean;
  release_date?: string; // Assuming ISO 8601 datetime string
  publish_date?: string; // Assuming ISO 8601 datetime string
  is_playable: boolean;
}

export interface ReleaseTagParams {
  release_id: string;
  tag_id: string;
}

export interface UpdateReleaseParams {
  title: string;
  description?: string;
  type: string;
  release_date?: string; // Assuming ISO 8601 datetime string
  publish_date?: string; // Assuming ISO 8601 datetime string
  short_url: string;
  private_url?: string;
  artwork_uri: string;
  price: number;
  label?: string;
  genre?: string;
  is_hidden_by_artist?: boolean;
  payout_address: string;
}

export type UpdateReleaseResponse = {
  insert_tracks: {
    returning: {
      id: string;
    }[];
  };
};
