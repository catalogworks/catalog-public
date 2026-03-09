import type { GetUserIdsAndCheckIfArtistResponse } from "../types/gql/queries/getUserIdsAndCheckIfArtist";
import { makeGqlRequest } from "../utils/makeGqlRequest";

export const getUserIdsAndCheckIfArtist = async (userIds: string[]): Promise<GetUserIdsAndCheckIfArtistResponse['catalog_users']> => {
    const query = `
  query GetUsers($userIds: [String!]!) {
    catalog_users(where: {id: {_in: $userIds}}) {
      id
      isArtist
      is_c2_artist
    }
  }
  `;

    const data: GetUserIdsAndCheckIfArtistResponse = await makeGqlRequest(query, {
        userIds,
    });

    return data.catalog_users;
}