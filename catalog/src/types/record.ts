import { Tracks, Squidward_Token } from "@/types/__generated__/hasura/types";

export type GridItemRecord = {
  track: Tracks;
  token: Squidward_Token;
};

export type TrackResult = {
  artist_id: string;
  artist_handle: string;
  artist_name: string;
  artist_picture: string;
  ipfs_hash_lossy_artwork: string;
  title: string;
  track_id: string;
};
