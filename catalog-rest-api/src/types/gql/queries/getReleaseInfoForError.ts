export interface GetReleaseInfoForErrorResponse {
  releases_by_pk: {
    title: string;
    short_url: string;
    creator: {
      handle: string;
      name: string;
    };
    tracks: {
      track: {
        id: string;
        short_url: string;
        title: string;
      };
    }[];
  };
}
