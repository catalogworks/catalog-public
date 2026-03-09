// Utils
import { getCurrentUtcTimestamp } from "@/utils/date";
import {
  constructPlaylistCoverImgFilePath,
  generatePlaylistSlug,
} from "@/utils/playlists";

// Actions
import { uploadImageToFilebase } from "@/utils/upload";

// GQL
import { makeGqlRequest } from "@/utils/services";
import {
  CREATE_PLAYLIST,
  DELETE_PLAYLIST_BY_ID,
  ADD_TRACKS_TO_PLAYLIST,
  UPDATE_PLAYLIST_WITH_TRACKS,
  UPDATE_PLAYLIST,
} from "@/gql/mutations";

// Types
import { Playlists_Tracks, Tracks } from "@/types/__generated__/hasura/types";
import { RecursivePartial } from "@/types/misc";

export const createPlaylist = async (
  playlist,
  track: Tracks,
  userId: string,
) => {
  const slug = generatePlaylistSlug(playlist.title, userId);
  const path = constructPlaylistCoverImgFilePath(
    slug,
    playlist.coverImgFile.type,
  );
  let uploadedImg;

  // Upload image to filebase
  try {
    uploadedImg = await uploadImageToFilebase(playlist.coverImgFile, path);
  } catch (err) {
    console.error(err);
    throw err;
  }

  // Create playlist in hasura
  try {
    const { title, notes, isPrivate, type } = playlist;
    const newPlaylist = await makeGqlRequest(CREATE_PLAYLIST, {
      creator_id: userId,
      slug,
      title,
      description: notes,
      isPrivate,
      ipfs_hash_cover_img: uploadedImg,
      type,
      track: {
        order: 1,
        track_id: track.id,
      },
    });
    return newPlaylist;
  } catch (err) {
    console.error(err);
    throw err;
  }
};

export const updatePlaylist = async (playlist) => {
  const {
    id: playlistId,
    title,
    description,
    isPrivate,
    ipfs_hash_cover_img,
    type,
  } = playlist;

  try {
    const updatedPlaylist = await makeGqlRequest(UPDATE_PLAYLIST, {
      playlistId,
      title,
      description,
      isPrivate,
      ipfs_hash_cover_img,
      type,
    });
    return updatedPlaylist;
  } catch (err) {
    console.error(err);
    throw err;
  }
};

export const updatePlaylistWithTracks = async (
  playlist,
  tracklist: RecursivePartial<Playlists_Tracks>[],
) => {
  const {
    id: playlistId,
    title,
    description,
    isPrivate,
    ipfs_hash_cover_img,
    type,
  } = playlist;

  const tracks = tracklist.map(({ track_id, playlist_id, order }) => ({
    track_id,
    playlist_id,
    order,
  }));

  try {
    const updatedPlaylist = await makeGqlRequest(UPDATE_PLAYLIST_WITH_TRACKS, {
      playlistId,
      title,
      description,
      isPrivate,
      ipfs_hash_cover_img,
      type,
      tracks,
      now: getCurrentUtcTimestamp(),
    });
    return updatedPlaylist;
  } catch (err) {
    console.error(err);
    throw err;
  }
};

export const deletePlaylist = async (playlistId: string) => {
  try {
    return await makeGqlRequest(DELETE_PLAYLIST_BY_ID, { playlistId });
  } catch (err) {
    console.error(err);
    throw err;
  }
};

export const addTrackToPlaylist = async (
  track: RecursivePartial<Tracks>,
  playlist,
) => {
  const objects = [
    {
      playlist_id: playlist.id,
      track_id: track.id,
      order: playlist.tracks.length + 1,
    },
  ];

  try {
    const updatedPlaylist = await makeGqlRequest(ADD_TRACKS_TO_PLAYLIST, {
      objects,
      playlist_id: playlist.id,
      now: getCurrentUtcTimestamp(),
    });
    return updatedPlaylist;
  } catch (err) {
    console.error(err);
    throw err;
  }
};
