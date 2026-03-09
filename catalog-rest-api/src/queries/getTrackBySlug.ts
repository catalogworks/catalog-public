import { fetchFromCatalogAPI } from "../utils/fetchFromCatalogAPI";
import { HASURA_HEADERS } from "../constants/queries";

interface GetTrackByShortURLArtistResponse {
  tracks: {
    id: string;
    title: string;
    description: string;
    duration: number;
    nft_id: string;
    nft_content_hash: string;
    nft_metadata_hash: string;
    ipfs_hash_audio: string;
    ipfs_hash_artwork: string;
    ipfs_hash_metadata: string;
    created_at: string;
    artist: {
      id: string;
      handle: string;
      name: string;
      picture_uri: string;
    };
  }[];
}
export const getTrackBySlug = async (slug: string, userId: string) => {
  const query = `
    query GetTrackByShortURLArtist($artist_id: String!, $short_url: String!) {
        tracks(
          where: {
            _and: { short_url: { _eq: $short_url }, artist_id: { _eq: $artist_id } }
          }
        ) {
          id
          title
          description
          duration
          nft_id
          nft_content_hash
          nft_metadata_hash
          ipfs_hash_audio
          ipfs_hash_artwork
          ipfs_hash_metadata
          created_at
          artist {
            id
            handle
            name
            picture_uri
          }
        }
      }
    `;

  const body = JSON.stringify({
    query: query,
    variables: { artist_id: userId, short_url: slug },
  });

  try {
    const response =
      await fetchFromCatalogAPI<GetTrackByShortURLArtistResponse>({
        method: "POST",
        headers: HASURA_HEADERS,
        body: body,
      });

    const data = response.data;
    return data.tracks;
  } catch (error) {
    console.error(error);
    throw error;
  }
};
