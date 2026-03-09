export type SearchResult = {
  search_tracks2: SearchRecord[];
  search_artists: SearchArtist[];
  search_users: SearchUser[];
  search_playlists: SearchPlaylist[];
};

export type OrderedResultsType = {
  records: SearchRecord[];
  artists: SearchArtist[];
  playlists: SearchPlaylist[];
  users: SearchUser[];
};

export type SearchRecord = {
  title: string;
  ipfs_hash_lossy_artwork: string;
  artist: {
    handle: string;
    name: string;
  };
  short_url: string;
  token: {
    owner: string;
  };
};

export type SearchArtist = {
  handle: string;
  name: string;
  picture_uri: string;
  catalog_aggregate: {
    aggregate: {
      count: number;
    };
  };
};

export type SearchUser = {
  handle: string;
  name: string;
  picture_uri: string;
  owned_tokens_count: number;
};

export type SearchPlaylist = {
  id: string;
  title: string;
  ipfs_hash_cover_img: string;
  creator: {
    id: string;
    handle: string;
  };
  tracks_aggregate: {
    aggregate: {
      count: number;
    };
  };
};
