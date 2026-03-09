import type { GetArtistNameResponse } from "../types/gql/queries/getArtistName";
import { makeGqlRequest } from "../utils/makeGqlRequest";

export const getArtistNameForId = async (userId: string): Promise<string> => {
  const query = `
query GetArtistName($userId: String!) {
  catalog_users(where: {id: {_eq: $userId}}) {
    name
  }
}
`;

  const data: GetArtistNameResponse = await makeGqlRequest(query, {
    userId,
  });

  return data.catalog_users[0]?.name;
};
