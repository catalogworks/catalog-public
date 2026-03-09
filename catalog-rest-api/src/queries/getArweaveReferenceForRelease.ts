import { makeGqlRequest } from "../utils/makeGqlRequest";

export interface GetArweaveDataForRelease {
  releases: {
    id: string;
    artwork_uri: string;
  }[];
}

export const getArweaveReferencesForRelease = async (
  releaseId: string,
): Promise<GetArweaveDataForRelease> => {
  const query = `
    query GetArweaveForRelease($id: uuid!) {
      releases(where: {id: {_eq: $id}}) {
        id
        artwork_uri
      }
    }
  `;

  const resp: GetArweaveDataForRelease = await makeGqlRequest(query, {
    id: releaseId,
  });
  return resp;
};
