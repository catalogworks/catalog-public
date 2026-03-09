import { makeGqlRequest } from "../utils/makeGqlRequest";


/**
 * update artist access in users table
 * @param userIds - user to update artist access
 * @param isArtist - boolean value to update
 * @param isC2Artist - boolean value to update
 */

export const updateUsersArtistAccess = async (
    userIds: Array<string>,
    isArtist: boolean,
    isC2Artist: boolean,
) => {
    const mutation = `
    mutation UpdateUsersArtistAccess($userIds: [String!]!, $isArtist: Boolean!, $isC2Artist: Boolean!) {
        update_users(where: {id: {_in: $userIds}}, _set: {isArtist: $isArtist, is_c2_artist: $isC2Artist}) {
            affected_rows
        }
    }
    `;

    return await makeGqlRequest(
        mutation,
        { userIds, isArtist, isC2Artist },
        { isAdmin: true }
    )
}