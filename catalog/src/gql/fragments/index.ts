import { gql } from "graphql-tag";

// Client
import PLAYLIST_FRAGMENT from "./client/PLAYLIST_FRAGMENT.gql";
import UPDATE_PLAYLIST_TRACKS_FRAGMENT from "./client/UPDATE_PLAYLIST_TRACKS_FRAGMENT.gql";
import TRACK_FRAGMENT from "./client/TRACK_FRAGMENT.gql";
import USER_FRAGMENT from "./client/USER_FRAGMENT.gql";
import UPLOAD_FRAGMENT from "./client/UPLOAD_FRAGMENT.gql";

// Client
export const PlaylistFragment = gql`
  ${PLAYLIST_FRAGMENT}
  ${TRACK_FRAGMENT}
`;
export const UpdatePlaylistTracksFragment = gql`
  ${UPDATE_PLAYLIST_TRACKS_FRAGMENT}
  ${TRACK_FRAGMENT}
`;
export const UserFragment = gql`
  ${USER_FRAGMENT}
  ${TRACK_FRAGMENT}
  ${PLAYLIST_FRAGMENT}
`;
export const UploadFragment = gql`
  ${UPLOAD_FRAGMENT}
`;
export const TrackFragment = gql`
  ${TRACK_FRAGMENT}
`;
