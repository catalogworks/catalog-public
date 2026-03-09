export interface GetUserIdsAndCheckIfArtistResponse {
    catalog_users: {
        id: string;
        isArtist: boolean;
        is_c2_artist: boolean;
    }[];
}