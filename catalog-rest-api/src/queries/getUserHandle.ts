import type { GetUserHandleResponse } from "../types/gql/queries/getUserHandle";
import { makeGqlRequest } from "../utils/makeGqlRequest";

export const getUserHandle = async (
  userId: string,
  bearerToken?: string,
  isAdmin?: boolean,
) => {
  const query = `
      query GetUserId($userId: String!) {
        catalog_users(where: {id: {_eq: $userId}}) {
          handle
          name
        }
      }
    `;

  const data: GetUserHandleResponse = await makeGqlRequest(
    query,
    {
      userId,
    },
    isAdmin ? { isAdmin: true } : { bearerToken },
  );
  return data.catalog_users[0];
};
