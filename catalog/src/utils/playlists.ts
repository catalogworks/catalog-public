// Constants
import {
  SUPPORTED_IMAGE_FORMATS,
  MAX_FILE_SIZE_COVER_ART,
} from "@/constants/playlist";
import {
  IMAGE_TOO_LARGE_ERR,
  UNSUPPORTED_IMAGE_FORMAT_ERR,
} from "@/constants/errors";

// Utils
import { generateUUID } from "@/utils/misc";
import {
  isFileTooLarge,
  getEnvironmentPrefix,
  getFormatFromMimeType,
} from "./upload";

// Types
import { PlaylistTrack } from "@/components/Pages/Playlists/components/MiniTrackItemContainer/MiniTrackItemContainer";

export const getQueueForPlaylist = (playlist) => {
  const tracks = playlist.tracks.map((track) => track.track);
  return tracks;
};

export const getPlaylistLengthAndDuration = (playlist: PlaylistTrack[]) => {
  function minDecimalToMinSec(minutes) {
    let min = Math.floor(Math.abs(minutes));
    const sec = Math.floor((Math.abs(minutes) * 60) % 60);
    if (!min) {
      min = 1;
    }
    return [min, sec];
  }

  const playlistLength = playlist.length;
  const playlistDuration =
    playlist.reduce((duration, track) => {
      return (duration += track.track.duration);
    }, 0) / 60;

  const [durationMin, durationSec] = minDecimalToMinSec(playlistDuration);
  return { playlistLength, durationMin, durationSec };
};

export const generatePlaylistSlug = (title, userId) =>
  title
    .trim()
    .replace(/[\W_]+/g, "-")
    .toLowerCase() +
  "_" +
  userId +
  "_" +
  generateUUID();

export const constructPlaylistCoverImgFilePath = (slug, mimeType) => {
  const envPrefix = getEnvironmentPrefix();
  const fileType = getFormatFromMimeType(mimeType);
  const fileName = "cover_img" + fileType;
  const filePath = `${envPrefix}/playlist/${slug}/${fileName}`;
  return filePath;
};

export function updateCoverImage(
  e,
  setCoverImgError,
  setCoverImgFile,
  setCoverImgPreview,
) {
  const imgFile = e.target.files[0];
  if (!imgFile) {
    return;
  }

  if (!SUPPORTED_IMAGE_FORMATS.includes(imgFile.type) || !imgFile.type) {
    return setCoverImgError(UNSUPPORTED_IMAGE_FORMAT_ERR);
  }
  if (isFileTooLarge(imgFile.size, MAX_FILE_SIZE_COVER_ART)) {
    return setCoverImgError(IMAGE_TOO_LARGE_ERR(MAX_FILE_SIZE_COVER_ART));
  }

  const previewUrl = URL.createObjectURL(imgFile);

  const img = new Image();
  img.src = previewUrl;

  img.onload = () => {
    setCoverImgPreview(previewUrl);
    setCoverImgError(null);
    setCoverImgFile(imgFile);
  };
}
