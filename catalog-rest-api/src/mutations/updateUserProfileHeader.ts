import { makeGqlRequest } from "../utils/makeGqlRequest";

/**
 * update backgroundURI in users table
 * @param userId - user to update header
 * @param pictureURI - uri of picture to update
 * @param jwt - auth token
 */

export const updateUserProfileHeader = async (
    userId: string,
    pictureURI: string,
    jwt: string,
) => {
    const mutation = `
    mutation UpdateUserProfileHeader($userId: String!, $pictureURI: String!) {
        update_users(where: { id: { _eq: $userId } }, _set: { background_uri: $pictureURI }) {
            affected_rows
        }
    }
`;

    return await makeGqlRequest(
        mutation,
        { userId, pictureURI },
        { bearerToken: jwt },
    );
}