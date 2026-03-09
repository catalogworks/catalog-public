import { fetchFromCatalogAPI } from "../utils/fetchFromCatalogAPI";
import { HASURA_HEADERS } from "../constants/queries";

interface MinimalUserResponse {
  users_by_pk: {
    id: string;
    name: string;
    handle: string;
    description: string;
    picture_uri: string;
    isArtist: boolean;
  } | null;
}

export const checkIfUserIsArtist = async (userId: string) => {
  const query = `
    query GetMinimalUserById($id: String!) {
        users_by_pk(id: $id) {
          id
          name
          handle
          description
          picture_uri
          isArtist
        }
      }
    `;

  const body = JSON.stringify({
    query: query,
    variables: { id: userId.toLowerCase() },
  });

  try {
    const response = await fetchFromCatalogAPI<MinimalUserResponse>({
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
