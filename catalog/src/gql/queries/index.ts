import { gql } from "graphql-tag";

// Fragments
import {
  PlaylistFragment,
  UserFragment,
  UploadFragment,
  TrackFragment,
} from "../fragments";

// Queries
import getAllArtistsWithTracks from "./users/getAllArtistsWithTracks.gql";
import getUserById from "./users/getUserById.gql";
import checkUserInfoForUniqueness from "./users/checkUserInfoForUniqueness.gql";
import getUserProfileById from "./users/getUserProfileById.gql";
import getUserProfileByHandle from "./users/getUserProfileByHandle.gql";
import getUserByHandle from "./users/getUserByHandle.gql";
import getUserByHandleOrId from "./users/getUserByHandleOrId.gql";
import getUserProfileByHandleOrId from "./users/getUserProfileByHandleOrId.gql";
import getMinimalUserById from "./users/getMinimalUserById.gql";
import getMinimalUserByHandle from "./users/getMinimalUserByHandle.gql";
import getHandlesFromAddresses from "./users/getHandlesFromAddresses.gql";
import SearchUsersByHandleAndName from "./users/searchUsersByHandleAndName.gql";
import getAllArtists from "./users/getAllArtists.gql";
import getUserProofById from "./users/getUserProofById.gql";
import searchTracks from "./tracks/searchTracks.gql";
import getAllTracks from "./tracks/getAllTracks.gql";
import getAllTracksByArtistId from "./tracks/getAllTracksByArtistId.gql";
import getAllTracksWithNftIds from "./tracks/getAllTracksWithNFTIds.gql";
import getTrackById from "./tracks/getTrackById.gql";
import getTrackByContentHash from "./tracks/getTrackByContentHash.gql";
import getArtistTrackWithShortUrl from "./tracks/getArtistTrackWithShortUrl.gql";
import getTrackByUrl from "./tracks/getTrackByUrl.gql";
import getTracksByNFTIds from "./tracks/getTracksByNFTIds.gql";
import getTrackByContractAndTokenId from "./tracks/getTrackByContractAndTokenId.gql";
import getUserUploads from "./uploads/getUserUploads.gql";
import getUploadById from "./uploads/getUploadById.gql";
import getUploadsCountByUserId from "./uploads/getUploadsCountByUserId.gql";
import getPlaylistById from "./playlists/getPlaylistById.gql";
import getPlaylistsByUserId from "./playlists/getPlaylistsByUserId.gql";
import getSearchResults from "./search/getSearchResults.gql";

export const CHECK_USER_INFO_FOR_UNIQUENESS = gql`
  ${checkUserInfoForUniqueness}
  ${UserFragment}
`;

export const GET_ALL_ARTISTS_WITH_TRACKS = gql`
  ${getAllArtistsWithTracks}
`;

export const GET_USER_BY_ID = gql`
  ${getUserById}
  ${TrackFragment}
  ${PlaylistFragment}
`;

export const GET_USER_PROFILE_BY_ID = gql`
  ${getUserProfileById}
  ${TrackFragment}
  ${PlaylistFragment}
`;

export const GET_USER_PROFILE_BY_HANDLE = gql`
  ${getUserProfileByHandle}
  ${TrackFragment}
  ${PlaylistFragment}
`;

export const GET_USER_PROFILE_BY_HANDLE_OR_ID = gql`
  ${getUserProfileByHandleOrId}
  ${UserFragment}
`;

export const GET_MINIMAL_USER_BY_ID = gql`
  ${getMinimalUserById}
`;

export const GET_USER_BY_HANDLE = gql`
  ${getUserByHandle}
  ${TrackFragment}
  ${PlaylistFragment}
`;

export const GET_USER_BY_HANDLE_OR_ID = gql`
  ${getUserByHandleOrId}
`;

export const GET_MINIMAL_USER_BY_HANDLE = gql`
  ${getMinimalUserByHandle}
`;

export const GET_HANDLES_FROM_ADDRESSES = gql`
  ${getHandlesFromAddresses}
`;

export const SEARCH_USERS_BY_HANDLE_AND_NAME = gql`
  ${SearchUsersByHandleAndName}
`;

export const GET_ALL_ARTISTS = gql`
  ${getAllArtists}
`;

export const GET_USER_PROOF_BY_ID = gql`
  ${getUserProofById}
`;

export const SEARCH_TRACKS = gql`
  ${searchTracks}
`;

export const GET_ALL_TRACKS = gql`
  ${getAllTracks}
  ${TrackFragment}
`;

export const GET_ALL_TRACKS_BY_ARTIST_ID = gql`
  ${getAllTracksByArtistId}
  ${TrackFragment}
`;

export const GET_ALL_TRACKS_WITH_NFT_IDS = gql`
  ${getAllTracksWithNftIds}
  ${TrackFragment}
`;

export const GET_TRACK_BY_ID = gql`
  ${getTrackById}
`;

export const GET_TRACK_BY_CONTENT_HASH = gql`
  ${getTrackByContentHash}
  ${TrackFragment}
`;

export const GET_ARTIST_TRACK_BY_SHORT_URL = gql`
  ${getArtistTrackWithShortUrl}
  ${TrackFragment}
`;

export const GET_TRACK_BY_URL = gql`
  ${getTrackByUrl}
`;

export const GET_TRACK_BY_CONTRACT_AND_TOKEN_ID = gql`
  ${getTrackByContractAndTokenId}
`;

export const GET_TRACKS_BY_NFT_IDS = gql`
  ${getTracksByNFTIds}
  ${TrackFragment}
`;

export const GET_USER_UPLOADS = gql`
  ${getUserUploads}
  ${UploadFragment}
`;

export const GET_UPLOAD_BY_ID = gql`
  ${getUploadById}
  ${UploadFragment}
`;

export const GET_UPLOADS_COUNT_BY_USER_ID = gql`
  ${getUploadsCountByUserId}
`;

export const GET_PLAYLISTS_BY_USER_ID = gql`
  ${getPlaylistsByUserId}
  ${PlaylistFragment}
`;

export const GET_PLAYLIST_BY_ID = gql`
  ${getPlaylistById}
  ${PlaylistFragment}
`;

export const GET_SEARCH_RESULTS = gql`
  ${getSearchResults}
`;
