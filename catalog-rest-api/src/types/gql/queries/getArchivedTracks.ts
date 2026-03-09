export interface GetArchivedTracksResponse {
  releases_by_pk: {
    album_id: string;
    tracks: {
      track: {
        id: string;
      };
    }[];
  };
}
