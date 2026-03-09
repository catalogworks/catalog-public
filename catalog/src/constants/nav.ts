// *** HOME ***
// Top level
export const RECORDS = "RECORDS";
export const ARTISTS = "ARTISTS";
export const LISTENERS = "LISTENERS";
export const HOME_NAV_ITEMS = [
  {
    type: RECORDS,
    text: "Records",
  },
  {
    type: ARTISTS,
    text: "Artists",
  },
];

// Filters
export const ALL = "ALL";
export const AUCTIONS = "AUCTIONS";
export const BUY_NOW = "BUY_NOW";
export const HOME_RECORDS_FILTERS = [
  {
    type: ALL,
    text: "All records",
  },
  {
    type: AUCTIONS,
    text: "Auctions",
  },
  {
    type: BUY_NOW,
    text: "Buy now",
  },
];
export const HOME_ARTISTS_FILTERS = [
  {
    type: ALL,
    text: "All Artists",
  },
];
export const HOME_LISTENERS_FILTERS = [
  {
    type: ALL,
    text: "All",
  },
];

// Sort options
export const LATEST = "Latest";
export const OLDEST = "Earliest";
export const A_Z = "A-Z";
export const Z_A = "Z-A";
export const SHUFFLE = "Shuffle";
export const RECENTLY_TRADED = "Recently traded";
export const ARTISTS_SORTING_OPTIONS = [LATEST, OLDEST, A_Z, Z_A];
export const RECORD_SORTING_OPTIONS = [LATEST, OLDEST];

// Profile
export const CATALOG = "CATALOG";
export const COLLECTION = "COLLECTION";
export const OPEN_OFFERS = "OPEN_OFFERS";
export const PLAYLISTS = "PLAYLISTS";
export const SPLITS = "SPLITS";
export const BOOKMARKS = "BOOKMARKS";

export const CATALOG_NAV_ITEM = {
  type: CATALOG,
  text: "Catalog",
  path: "catalog",
};
export const COLLECTION_NAV_ITEM = {
  type: COLLECTION,
  text: "Collection",
  path: "collection",
};
export const PLAYLISTS_NAV_ITEM = {
  type: PLAYLISTS,
  text: "Playlists",
  path: "playlists",
};
export const SPLITS_NAV_ITEM = {
  type: SPLITS,
  text: "Splits",
  path: "splits",
};
export const OFFERS_NAV_ITEM = {
  type: OPEN_OFFERS,
  text: "Offers",
  path: "offers",
};
export const BOOKMARKS_NAV_ITEM = {
  type: BOOKMARKS,
  text: "Bookmarks",
  path: "bookmarks",
};

// Record Detail
export const RECORD_HISTORY = "RECORD_HISTORY";
export const RECORD_BIDS = "RECORD_BIDS";
export const RECORD_OFFERS = "RECORD_OFFERS";
export const TRACK_DETAIL_NAV_ITEMS = [
  {
    type: RECORD_HISTORY,
    text: "History",
  },
  {
    type: RECORD_BIDS,
    text: "Auction",
  },
  {
    type: RECORD_OFFERS,
    text: "Offers",
  },
];

// Upload flow
export const VIEW_SPLIT = "VIEW_SPLIT";
export const CREATE_SPLIT = "CREATE_SPLIT";
export const EDIT_SPLIT = "EDIT_SPLIT";
