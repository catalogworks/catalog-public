import { makeGqlRequest } from "../utils/makeGqlRequest";

/**
 * update background_uri in releases table
 * @param releaseId - release to update background
 * @param pictureURI - uri of picture to update
 * @param jwt - auth token
 */

export const updateReleaseBackground = async (
  releaseId: string,
  pictureURI: string,
  jwt: string,
) => {
  const mutation = `
    mutation UpdateReleaseBackground($releaseId: uuid!, $pictureURI: String!) {
        update_releases(where: { id: { _eq: $releaseId } }, _set: { background_uri: $pictureURI }) {
            affected_rows
        }
    }
`;

  return await makeGqlRequest(
    mutation,
    { releaseId, pictureURI },
    { bearerToken: jwt },
  );
};
