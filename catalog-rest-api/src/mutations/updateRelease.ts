import type { UpdateReleaseResponse } from "../types/gql/mutations/updateRelease";
import {
  constructFullUpdateReleaseMutation,
  type UpdateReleaseArguments,
} from "../utils/mutation/constructMutation";
import { makeGqlRequest } from "../utils/makeGqlRequest";

/**
 * Updates the data for a release, and it's associated tracks, collaborators and tags
 */
export const updateRelease = async (
  updateReleaseArguments: UpdateReleaseArguments,
): Promise<UpdateReleaseResponse> => {
  const { mutation, mutationVariables } = constructFullUpdateReleaseMutation(
    updateReleaseArguments,
  );
  return await makeGqlRequest(mutation, mutationVariables, { isAdmin: true });
};
