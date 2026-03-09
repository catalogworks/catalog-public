import { gql } from "graphql-tag";

// Fragments
import {
  PlaylistFragment,
  UpdatePlaylistTracksFragment,
  UploadFragment,
  TrackFragment,
} from "../fragments";

// Mutations
import createPlaylist from "./playlists/createPlaylist.gql";
import deletePlaylistById from "./playlists/deletePlaylistById.gql";
import updatePlaylist from "./playlists/updatePlaylist.gql";
import updatePlaylistWithTracks from "./playlists/updatePlaylistWithTracks.gql";
import addTracksToPlaylist from "./playlists/addTracksToPlaylist.gql";
import createUser from "./users/createUser.gql";
import updateUserProfile from "./users/updateUserProfile.gql";
import updateUserSettings from "./users/updateUserSettings.gql";
import updateUserProof from "./users/updateUserProof.gql";
import createUpload from "./tracks/createUpload.gql";
import deleteUpload from "./tracks/deleteUpload.gql";
import deleteUploadsByContentHash from "./uploads/deleteUploadsByContentHash.gql";
import createTrack from "./tracks/createTrack.gql";
import updateTrackWithNFTId from "./tracks/updateTrackWithNFTId.gql";
import createTrackDeleteUpload from "./tracks/createTrackDeleteUpload.gql";

export const CREATE_PLAYLIST = gql`
  ${createPlaylist}
  ${PlaylistFragment}
`;

export const ADD_TRACKS_TO_PLAYLIST = gql`
  ${addTracksToPlaylist}
  ${PlaylistFragment}
`;

export const DELETE_PLAYLIST_BY_ID = gql`
  ${deletePlaylistById}
`;

export const UPDATE_PLAYLIST = gql`
  ${updatePlaylist}
  ${UpdatePlaylistTracksFragment}
`;
export const UPDATE_PLAYLIST_WITH_TRACKS = gql`
  ${updatePlaylistWithTracks}
  ${UpdatePlaylistTracksFragment}
`;

export const CREATE_USER = gql`
  ${createUser}
`;

export const UPDATE_USER_PROFILE = gql`
  ${updateUserProfile}
  ${TrackFragment}
`;

export const UPDATE_USER_SETTINGS = gql`
  ${updateUserSettings}
  ${TrackFragment}
`;

export const UPDATE_USER_PROOF = gql`
  ${updateUserProof}
`;

export const DELETE_UPLOADS_BY_CONTENT_HASH = gql`
  ${deleteUploadsByContentHash}
  ${UploadFragment}
`;

export const CREATE_UPLOAD = gql`
  ${createUpload}
  ${UploadFragment}
`;

export const DELETE_UPLOAD = gql`
  ${deleteUpload}
  ${UploadFragment}
`;

export const CREATE_TRACK = gql`
  ${createTrack}
  ${TrackFragment}
`;

export const UPDATE_TRACK_WITH_NFT_ID = gql`
  ${updateTrackWithNFTId}
`;

export const CREATE_TRACK_DELETE_UPLOAD = gql`
  ${createTrackDeleteUpload}
  ${UploadFragment}
  ${TrackFragment}
`;
