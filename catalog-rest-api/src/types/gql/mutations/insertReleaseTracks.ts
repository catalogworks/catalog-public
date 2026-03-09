export interface InsertReleaseTrackParams {
  release_id: string;
  track_id: string;
  order: number;
}

export type UploadReleaseTracksResponse = {
  insert_tracks: {
    returning: {
      id: string;
      release_id: string;
      track_id: string;
    }[];
  };
};
