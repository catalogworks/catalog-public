export interface GetTrackInfoForErrorResponse {
  tracks_by_pk: {
    title: string;
    short_url: string;
    artist: {
      handle: string;
      name: string;
    };
    release: {
      title: string;
      short_url: string;
    }[];
  };
}
