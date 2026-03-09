import type { GetReleaseInfoForErrorResponse } from "../types/gql/queries/getReleaseInfoForError";
import { makeGqlRequest } from "../utils/makeGqlRequest";

export const getReleaseInfoForError = async (
  releaseId: string,
  bearerToken?: string,
  isAdmin?: boolean,
) => {
  const query = `
      query GetReleaseInfoForError($releaseId: uuid!) {
        releases_by_pk(id: $releaseId) {
          title
          short_url
          creator {
            handle
            name
          }
          tracks {
            track {
              id
              title
              short_url
            }
          }
        }
      }
    `;

  const data: GetReleaseInfoForErrorResponse = await makeGqlRequest(
    query,
    {
      releaseId,
    },
    isAdmin ? { isAdmin: true } : { bearerToken },
  );
  return data.releases_by_pk;
};
