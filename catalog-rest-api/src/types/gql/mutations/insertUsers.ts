export interface InsertUserParams {
  id: string;
  email?: string;
  name: string;
  handle: string;
  isArtist?: boolean;
  is_c2_artist?: boolean;
  invited_by?: string;
  is_dev?: boolean;
  picture_uri?: string;
  background_uri?: string;
}
