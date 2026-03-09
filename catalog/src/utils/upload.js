// Utils
import {
  makeGqlRequest,
  getRemoteAPIURL,
  makeAxiosRequest,
} from "@/utils/services";

// GQL
import { GET_ARTIST_TRACK_BY_SHORT_URL } from "@/gql/queries";

// Constants
import { CONSTRUCT_SLUG_ERR, UPLOAD_IMAGE_ERR } from "@/constants/errors";

// Actions
import { restoreNFT } from "@/actions/tracks/restoreNFT";

export const isFileTooLarge = (fileSize, sizeLimit) => {
  if (!sizeLimit) return false;
  const ONE_MB = 1048576; // bytes
  const limit = ONE_MB * sizeLimit;
  return fileSize > limit;
};

export const getEnvironmentPrefix = () =>
  process.env.NODE_ENV === "development" ? "dev" : "prod";

export const constructAudioFilePath = (userId, slug, songTitle, mimeType) => {
  const environmentPrefix = getEnvironmentPrefix();
  const fileType = getFormatFromMimeType(mimeType);
  const fileName = songTitle.trim().replace(/[\W_]+/g, "-") + fileType;
  const filePath = `${environmentPrefix}/users/${userId}/songs/${slug}/${fileName}`;
  return filePath;
};

export const constructMetadataPath = (userId, slug) => {
  const environmentPrefix = getEnvironmentPrefix();
  const filePath = `${environmentPrefix}/users/${userId}/songs/${slug}/metadata.json`;
  return filePath;
};

export const constructProfilePictureFilePath = (userId, mimeType) => {
  const environmentPrefix = getEnvironmentPrefix();
  const fileType = getFormatFromMimeType(mimeType);
  const fileName = `profile_picture${fileType}`;
  const filePath = `${environmentPrefix}/users/${userId}/images/${fileName}`;
  return filePath;
};

export const getFormatFromMimeType = (mimeType) => {
  if (!mimeType) return null;
  const map = {
    "audio/mp3": ".mp3",
    "audio/wav": ".wav",
    "audio/flac": ".flac",
    "audio/x-aiff": ".aif",
    "audio/x-pn-aiff": ".aif",
    "audio/x-rmf": ".aif",
    "sound/aiff": ".aif",
    "audio/aiff": ".aif",
    "audio/x-wav": ".wav",
    "image/jpg": ".jpg",
    "image/jpeg": ".jpeg", // todo - double check on this
    "image/png": ".png",
    "image/gif": ".gif",
  };
  return map[mimeType];
};

export const constructSlug = (text, addDate = false) => {
  // Only alphanumeric chars
  let slug = text
    .trim()
    .replace(/[\W_]+/g, "-")
    .toLowerCase();

  // If salt needed add Unix time in seconds as salt
  if (addDate) slug = `${slug}-${Math.floor(Date.now() / 1000)}`;

  return slug;
};

// Helper fn - Read File
/**
 *
 * @param {File} file
 * @returns {Promise<Buffer>}
 */
export const readFile = async (file) =>
  new Promise((resolve, reject) => {
    try {
      // Create FileReader and read file
      const reader = new FileReader();
      reader.onloadend = async () => {
        // Convert file from blob to buffer
        const fileBuffer = Buffer.from(reader.result);
        // console.log('readFile: file read!')
        resolve(fileBuffer);
      };
      reader.readAsArrayBuffer(file);
    } catch (err) {
      reject("readFile:", new Error(err));
    }
  });

export const constructSlugAndShortUrl = async (title, userId) => {
  const slug = constructSlug(title, true);
  let short_url;

  try {
    short_url = constructSlug(title, false);

    // Check to see if short_url exists
    // If this slug already exists, set shorturl to slug
    const { tracks } = await makeGqlRequest(GET_ARTIST_TRACK_BY_SHORT_URL, {
      artist_id: userId,
      short_url,
    });

    if (tracks.length) short_url = slug;

    return { slug, short_url };
  } catch (err) {
    console.error(err);
    throw CONSTRUCT_SLUG_ERR;
  }
};

/**
 * Uploads an image to the upload-api
 * @param {File} imageFile
 * @param {string} path
 * @returns {Promise<string>} - The cid of the uploaded image
 */
export const uploadImageToFilebase = async (imageFile, path) => {
  try {
    const payload = new FormData();
    payload.append("path", path);
    payload.append("file", imageFile);

    const url = getRemoteAPIURL("/api/v2/uploadImageFile");

    const uploadedImage = await makeAxiosRequest(url, {
      method: "POST",
      payload: payload,
    });
    return uploadedImage.data.filebaseResponse.cid;
  } catch (err) {
    console.error(err);
    throw UPLOAD_IMAGE_ERR;
  }
};

// uploadIdsandTracks: Type [[upload.id, track]]
export const findUploadsWithPotentialMints = async (uploadIdsandTracks) => {
  const found = [];
  for (const uploadIdAndTrack of uploadIdsandTracks) {
    const track = uploadIdAndTrack[1];
    const nft_id = await restoreNFT(track);
    found.push(nft_id);
  }
  return found;
};
