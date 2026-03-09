import { fetchFromCatalogAPI } from "../utils/fetchFromCatalogAPI";
import { HASURA_HEADERS } from "../constants/queries";

interface GetTagIdsResponse {
  tags: {
    id: string;
    name: string;
  }[];
}

export const getTagsByName = async (tagNames: string[]) => {
  const query = `
      query GetTagIds($names: [String!]!) {
        tags(where: {name: {_in: $names}}) {
          id
          name
        }
      }
    `;

  const body = JSON.stringify({
    query: query,
    variables: { names: tagNames },
  });

  try {
    const response = await fetchFromCatalogAPI<GetTagIdsResponse>({
      method: "POST",
      headers: HASURA_HEADERS,
      body: body,
    });

    const data = response.data;
    return data;
  } catch (error) {
    console.error(error);
    throw error;
  }
};
