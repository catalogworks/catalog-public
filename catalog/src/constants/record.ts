export const MAX_TITLE_LENGTH = 500;
export const MAX_ARTIST_NAME_LENGTH = 500;
export const MAX_NOTES_LENGTH = 100000;
export const MAX_FILE_SIZE_AUDIO = 200; // MB
export const MAX_FILE_SIZE_COVER_ART = 20; // MB
export const MIN_WIDTH_COVER_ART = 1000; // px
export const MIN_DURATION = 0.001; // seconds

export const SUPPORTED_AUDIO_FORMATS =
  "audio/aiff,audio/x-aiff,audio/wav,audio/x-wav,audio/flac";
export const SUPPORTED_IMAGE_FORMATS = "image/jpg,image/jpeg,image/png";

export const AUDIO_MIME_TYPE_PATTERN =
  /audio\/aiff|audio\/x-aiff|audio\/flac|audio\/wav|audio\/x-wav/;
export const IMAGE_MIME_TYPE_PATTERN = /image\/jpg|image\/jpeg|image\/png/;
export const CATALOG_VERSION_PATTERN = /catalog-20210202/;
