import type { GetUserIdsResponse } from "../types/gql/queries/getUserIds";
import { makeGqlRequest } from "../utils/makeGqlRequest";

export const getUserIds = async (userIds: string[]): Promise<string[]> => {
  const query = `
query GetUsers($userIds: [String!]!) {
  catalog_users(where: {id: {_in: $userIds}}) {
    id
  }
}
`;

  const data: GetUserIdsResponse = await makeGqlRequest(query, {
    userIds,
  });

  return data.catalog_users.map((x) => x.id);
};


