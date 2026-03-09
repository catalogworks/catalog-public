import type { GetUserHandlesResponse } from "../types/gql/queries/getUserHandles";
import { makeGqlRequest } from "../utils/makeGqlRequest";

export const getUserHandles = async (handles: string[]): Promise<string[]> => {
  const query = `
query GetUsers($handles: [String!]!) {
  catalog_users(where: {handle: {_in: $handles}}) {
    handle
  }
}
`;

  const data: GetUserHandlesResponse = await makeGqlRequest(query, {
    handles,
  });

  return data.catalog_users.map((x) => x.handle);
};
