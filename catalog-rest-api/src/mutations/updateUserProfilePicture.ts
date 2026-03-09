import { makeGqlRequest } from "../utils/makeGqlRequest";

/**
 * update pictureURI in users table
 * @param userId - user to update pfp
 * @param pictureURI - uri of picture to update
 * @param jwt - auth token
 * */
export const updateUserProfilePicture = async (
  userId: string,
  pictureURI: string,
  jwt: string,
) => {
  const mutation = `
  mutation UpdateUserProfilePicture($userId: String!, $pictureURI: String!) {
    update_users(where: { id: { _eq: $userId } }, _set: { picture_uri: $pictureURI }) {
      affected_rows
    }
  }
`;
  return await makeGqlRequest(
    mutation,
    { userId, pictureURI },
    { bearerToken: jwt },
  );
};
