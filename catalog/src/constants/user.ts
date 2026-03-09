export const MIN_DISPLAY_NAME_LENGTH = 1;
export const MAX_DISPLAY_NAME_LENGTH = 100;
export const MIN_HANDLE_LENGTH = 3;
export const MAX_HANDLE_LENGTH = 30;
export const MAX_DESCRIPTION_LENGTH = 1000;
export const MAX_NUM_LINKS = 10;
export const RESTRICTED_HANDLES = [
  // ROUTES
  "about",
  "account",
  "cosigns",
  "discover",
  "explore",
  "dashboard",
  "wiki",
  "tools",
  "stats",
  "guides",
  "faq",
  "stream",
  "feed",
  "notifications",
  "press",
  "schemas",
  "search",
  "settings",
  "signup",
  "spaces",
  "splits",
  "terms",
  "privacy",
  "upload",
  "uploads",
  "verify",
  "tags",
  // MISC
  "404",
  "500",
  "artists",
  "listeners",
  "collectors",
  "collections",
  "collection",
  "shuffle",
  "bids",
  "niggers",
  "nigger",
];

export const DISPLAY_NAME_ERR_MSG = "Field cannot be empty";
export const HANDLE_ALPHA_NUM_ERR_MSG = "Must be 3+ alphanumeric characters";
export const HANDLE_TAKEN_ERR_MSG = "This handle is taken";
export const HANDLE_FORBIDDEN_ERR_MSG = "This handle is forbidden";
export const EMAIL_ERR_MSG = "Please enter a valid email";
export const CONTRACT_ADDRESSES = [
  {
    name: "Mirror Auctions",
    description: "This is the reserve auction contract used by mirror.xyz",
    handle: "Mirror Auction House",
    id_mainnet: "0x835f86ff1670917a786b72d1fd8dcc385e27dd77",
    id_rinkeby: "0x6f4ca28055b7271a8a931855d739fce62e8a5db7",
  },
  {
    name: "Zora Auction House",
    handle: "Zora Auction House",
    description: "This is the auction house contract used by zora.co",
    id_mainnet: "0xe468ce99444174bd3bbbed09209577d25d1ad673",
    id_rinkeby: "0xe7dd1252f50b3d845590da0c5eadd985049a03ce",
  },
];
