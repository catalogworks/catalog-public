import { fetchFromCatalogAPI } from "../utils/fetchFromCatalogAPI";
import { HASURA_HEADERS } from "../constants/queries";

interface GetTrackByShortURLArtistResponse {
  releases: {
    id: string;
    short_url: string;
  }[];
  tracks: {
    id: string;
    short_url: string;
  }[];
  draft_releases: {
    id: string;
    short_url: string;
  }[];
  draft_tracks: {
    id: string;
    short_url: string;
  }[];
}

export const getTracksBySlugBatch = async (
  releaseShortUrls: string[],
  trackShortUrls: string[],
  userId: string,
) => {
  const query = `
    query GetTrackByShortURLArtist($artist_id: String!, $releaseShortUrls: [String!], $trackShortUrls: [String!]) {
      releases(where: {_and: {short_url: {_in: $releaseShortUrls}, creator_id: {_eq: $artist_id}}}) {
        id
        short_url
      }
      tracks(where: {_and: {short_url: {_in: $trackShortUrls}, artist_id: {_eq: $artist_id}}}) {
        id
        short_url
      }
      draft_releases(where: {_and: {short_url: {_in: $releaseShortUrls}, creator_id: {_eq: $artist_id}}}) {
        id
        short_url
      }
      draft_tracks(where: {_and: {short_url: {_in: $trackShortUrls}, artist_id: {_eq: $artist_id}}}) {
        id
        short_url
      }
    }
    `;

  const body = JSON.stringify({
    query: query,
    variables: { artist_id: userId, trackShortUrls, releaseShortUrls },
  });

  try {
    const response =
      await fetchFromCatalogAPI<GetTrackByShortURLArtistResponse>({
        method: "POST",
        headers: HASURA_HEADERS,
        body: body,
      });

    // merge short_urls from non-draft/draft tables
    const allReleaseShortUrls = new Set<string>();
    for (const r of response.data.releases) {
      allReleaseShortUrls.add(r.short_url);
    }
    if (response.data.draft_releases) {
      for (const dr of response.data.draft_releases) {
        allReleaseShortUrls.add(dr.short_url);
      }
    }

    const allTrackShortUrls = new Set<string>();
    for (const t of response.data.tracks) {
      allTrackShortUrls.add(t.short_url);
    }
    if (response.data.draft_tracks) {
      for (const dt of response.data.draft_tracks) {
        allTrackShortUrls.add(dt.short_url);
      }
    }

    return {
      trackShortUrls: allTrackShortUrls,
      releaseShortUrls: allReleaseShortUrls,
    };
  } catch (error) {
    console.error(error);
    throw error;
  }
};
