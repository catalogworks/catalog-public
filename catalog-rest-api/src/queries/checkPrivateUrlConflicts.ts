import { fetchFromCatalogAPI } from "../utils/fetchFromCatalogAPI";
import { HASURA_HEADERS } from "../constants/queries";

interface CheckPrivateUrlConflictsResponse {
  releases: {
    id: string;
    private_url: string;
  }[];
}

export const checkPrivateUrlConflicts = async (
  privateUrls: string[],
  userId: string,
): Promise<Set<string>> => {
  const query = `
    query CheckPrivateUrlConflicts($creator_id: String!, $privateUrls: [String!]) {
      releases(where: {_and: {private_url: {_in: $privateUrls}, creator_id: {_eq: $creator_id}}}) {
        id
        private_url
      }
    }
    `;

  const body = JSON.stringify({
    query: query,
    variables: { creator_id: userId, privateUrls },
  });

  try {
    const response =
      await fetchFromCatalogAPI<CheckPrivateUrlConflictsResponse>({
        method: "POST",
        headers: HASURA_HEADERS,
        body: body,
      });

    const conflictingPrivateUrls = new Set<string>();

    for (const r of response.data.releases) {
      if (r.private_url) {
        conflictingPrivateUrls.add(r.private_url);
      }
    }

    return conflictingPrivateUrls;
  } catch (error) {
    console.error(error);
    throw error;
  }
};
