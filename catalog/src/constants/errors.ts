export const ADDRESS_NOT_FOUND = "ADDRESS_NOT_FOUND";
export const JWT_NOT_FOUND = "JWT_NOT_FOUND";
export const JWT_NOT_GENERATED = "JWT_NOT_GENERATED";
export const RESTRICTED_HANDLE = "RESTRICTED_HANDLE";
export const SIGNER_MISMATCH = "SIGNER_MISMATCH";
export const INVALID_MESSAGE = "INVALID_MESSAGE";
export const UNHANDLED_USER_ACTION = "UNHANDLED_USER_ACTION";
export const USER_ALREADY_EXISTS = "USER_ALREADY_EXISTS";
export const USER_NOT_FOUND = "USER_NOT_FOUND";
export const USER_NOT_IN_JWT = "USER_NOT_IN_JWT";
export const USER_NOT_UPDATED = "USER_NOT_UPDATED";
export const USER_IS_NOT_ARTIST = "USER_IS_NOT_ARTIST";
export const PROFILE_DESCRIPTION_TOO_LONG = "PROFILE_DESCRIPTION_TOO_LONG";
export const HASURA_QUERY = "HASURA_QUERY";
export const INDEXER_QUERY = "INDEXER_QUERY";
export const TRANSACTION_API = "TRANSACTION_API";

// Zora
export const FETCH_BIDS = "FETCH_BIDS";
export const FETCH_BIDS_ERR = {
  type: FETCH_BIDS,
  message: "Failed to fetch bids for record",
};

// Login
export const LOGIN_FAILED = "LOGIN_FAILED";
export const LOGIN_FAILED_ERR = {
  type: LOGIN_FAILED,
  message: "We're having trouble logging you in",
};

// Signup
export const SIGNUP_FAILED = "SIGNUP_FAILED";
export const SIGNUP_FAILED_ERR = {
  type: SIGNUP_FAILED,
  message: "There was a problem creating your account",
};

export const ADDRESS_NOT_FOUND_ERR = {
  type: ADDRESS_NOT_FOUND,
  message: "Wallet address not found in the database",
};

export const JWT_NOT_GENERATED_ERR = {
  type: JWT_NOT_GENERATED,
  message: "JWT not generated",
};

export const RESTRICTED_HANDLE_ERR = {
  type: RESTRICTED_HANDLE,
  message: "That handle is forbidden — please choose another",
};

export const PROFILE_DESCRIPTION_TOO_LONG_ERR = {
  type: PROFILE_DESCRIPTION_TOO_LONG,
  message: "Description can't be more than 1000 characters",
};

export const SIGNER_MISMATCH_ERR = {
  type: SIGNER_MISMATCH,
  message: "Authorization error: address does not match signer",
};

export const INVALID_MESSAGE_ERR = {
  type: INVALID_MESSAGE,
  message: "Provided invalid unsigned message",
};

export const JWT_NOT_FOUND_ERR = {
  type: JWT_NOT_FOUND,
  message: "JWT not found",
};

export const UNHANDLED_USER_ACTION_ERR = {
  type: UNHANDLED_USER_ACTION,
  message: "Unhandled user action in user reducer",
};

export const USER_ALREADY_EXISTS_ERR = {
  type: USER_ALREADY_EXISTS,
  message: "Email, handle, and/or wallet address is already taken",
  errors: {},
};

export const USER_NOT_FOUND_ERR = {
  type: USER_NOT_FOUND,
  message: "User not found in database",
};

export const USER_NOT_IN_JWT_ERR = {
  type: USER_NOT_IN_JWT,
  message: "User not found in JWT",
};

export const USER_NOT_UPDATED_ERR = {
  type: USER_NOT_UPDATED,
  message: "Failed to update user",
  log: "User update failed 👤💾🚫",
  errors: {},
};

export const USER_IS_NOT_ARTIST_ERR = {
  type: USER_IS_NOT_ARTIST,
  message: "User must be an artist to perform the requested action",
};

// Bid Errors
const AMOUNT_IS_ZERO = "AMOUNT_IS_ZERO";
const AMOUNT_TOO_LOW = "AMOUNT_TOO_LOW";
export const BALANCE_TOO_LOW = "BALANCE_TOO_LOW";
const SLICE_TOO_HIGH = "SLICE_TOO_HIGH";
const MATCHING_ASK_AMOUNT = "MATCHING_ASK_AMOUNT";
export const AMOUNT_IS_ZERO_ERR = {
  type: AMOUNT_IS_ZERO,
  message: "Amount cannot be 0",
};
export const AMOUNT_TOO_LOW_ERR = {
  type: AMOUNT_TOO_LOW,
  message: "Amount is too low",
};
export const BALANCE_TOO_LOW_ERR = {
  type: BALANCE_TOO_LOW,
  message: "Your balance is too low",
};
export const SLICE_TOO_HIGH_ERR = {
  type: SLICE_TOO_HIGH,
  message: "Slice is too high",
};
export const MATCHING_ASK_AMOUNT_ERR = {
  type: MATCHING_ASK_AMOUNT,
  message: "Can't update to the same price",
};

// Upload Errors
export const INVALID_ARTIST_FEE = "INVALID_ARTIST_FEE";
const CONSTRUCT_SLUG = "CONSTRUCT_SLUG";
const UPLOAD_AUDIO = "UPLOAD_AUDIO";
const UPLOAD_IMAGE = "UPLOAD_IMAGE";
const UPLOAD_METADATA = "UPLOAD_METADATA";
const DB_WRITE_ERROR = "DB_ERROR";
const RECORD_NOT_SIGNED = "RECORD_NOT_SIGNED";
const UNSUPPORTED_AUDIO_FORMAT = "UNSUPPORTED_AUDIO_FORMAT";
const UNSUPPORTED_IMAGE_FORMAT = "UNSUPPORTED_IMAGE_FORMAT";
const INVALID_IMAGE_DIMENSIONS = "INVALID_IMAGE_DIMENSIONS";
const IMG_TOO_SMALL = "IMG_TOO_SMALL";
const IMAGE_TOO_LARGE = "IMAGE_TOO_LARGE";
const IMAGE_NOT_SQUARE = "IMAGE_NOT_SQUARE";

export const CONSTRUCT_SLUG_ERR = {
  type: CONSTRUCT_SLUG,
  message: "Could not construct slug",
};

export const DB_WRITE_ERR = {
  type: DB_WRITE_ERROR,
  message: "Could not write to DB",
};

export const UPLOAD_METADATA_ERR = {
  type: UPLOAD_METADATA,
  message: "Failed to upload metadata",
};

export const UPLOAD_AUDIO_ERR = {
  type: UPLOAD_AUDIO,
  message: "Could not upload audio",
};

export const UPLOAD_IMAGE_ERR = {
  type: UPLOAD_IMAGE,
  message: "Could not upload image",
};

export const RECORD_NOT_SIGNED_ERR = {
  type: RECORD_NOT_SIGNED,
  message: "Didn't the sign the record",
};

export const UNSUPPORTED_AUDIO_FORMAT_ERR = {
  type: UNSUPPORTED_AUDIO_FORMAT,
  message: "Unsupported file type",
};

export const UNSUPPORTED_IMAGE_FORMAT_ERR = {
  type: UNSUPPORTED_IMAGE_FORMAT,
  message: "Unsupported image format",
};

export const INVALID_IMAGE_DIMENSIONS_SQUARE_ERR = {
  type: INVALID_IMAGE_DIMENSIONS,
  message: "Cover image must be square (1:1)",
};

export const IMG_TOO_SMALL_ERR = (minImgWidth) => ({
  type: IMG_TOO_SMALL,
  message: `This file is too small. Your artwork must be at least ${minImgWidth}px x ${minImgWidth}px.`,
});

export const IMAGE_TOO_LARGE_ERR = (maxSize) => {
  return {
    type: IMAGE_TOO_LARGE,
    message: `This file is too large. Catalog supports images up to ${maxSize} MB.`,
  };
};

export const IMAGE_NOT_SQUARE_ERR = (width, height) => {
  return {
    type: IMAGE_NOT_SQUARE,
    message: `Your image must have a 1:1 aspect ratio (currently ${width} x ${height} px)`,
  };
};

// Pressing a record
export const PRESS_RECORD = "PRESS_RECORD";
export const RECORD_IS_BEING_MINTED = "RECORD_IS_BEING_MINTED";
export const PRESS_RECORD_ERR = {
  type: PRESS_RECORD,
  message:
    "We're having trouble pressing your record right now. If the problem persists, hit up the #member-support channel in Discord (https://catalog.community).",
};
export const RECORD_IS_BEING_MINTED_ERR = {
  type: RECORD_IS_BEING_MINTED,
  message:
    "This record is currently being minted. Check back later, or speed up the transaction in your wallet.",
};

export const HASURA_QUERY_ERR = {
  type: HASURA_QUERY,
  message: "Error querying database",
};

export const INDEXER_QUERY_ERR = {
  type: INDEXER_QUERY,
  message: "Error querying Zora indexer",
};

export const TRANSACTION_API_ERR = {
  type: TRANSACTION_API,
  message: "Error handling transaction in backend",
};

// Wrap Ether
export const EPROM = "EPROM";
export const EPROM_ERR = {
  type: EPROM,
  message: "Be sure to leave some ETH for gas fees",
};

// Wallet
export const TX_CANCELED = "TX_CANCELED";
export const TX_SPED_UP_FAILED = "TX_SPED_UP_FAILED";
export const UNPREDICTABLE_GAS_LIMIT = "UNPREDICTABLE_GAS_LIMIT";
export const TX_CANCELED_ERR = {
  type: TX_CANCELED,
  message: "Transaction canceled",
};
export const TX_SPED_UP_FAILED_ERR = {
  type: TX_SPED_UP_FAILED,
  message: "Transaction failed to be sped up",
};
export const UNPREDICTABLE_GAS_LIMIT_ERR = {
  type: UNPREDICTABLE_GAS_LIMIT,
  message: "An error occurred - refresh and try again",
};

// User Proof
const FAILED_TO_GET_USER_PROOF = "FAILED_TO_GET_USER_PROOF";
export const USER_PROOF_FAILURE = {
  type: FAILED_TO_GET_USER_PROOF,
  message: "An error occurred - refresh and try again",
};

const FAILED_TO_CREATE_TRACK = "FAILED_TO_CREATE_TRACK";
export const CREATE_TRACK_FAILURE = {
  type: FAILED_TO_CREATE_TRACK,
  message: "An error occurred while trying to create new track",
};

// 0xsplits errors
export const ALREADY_A_RECIPIENT = "That account is already on this split";
