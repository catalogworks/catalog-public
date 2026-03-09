import { getUserIds } from "../../queries/getUserIds";
import type { InsertUserParams } from "../../types/gql/mutations/insertUsers";
import type { EditReleaseJobData } from "../../workers/editReleaseWorker";
import type { UploadReleaseJobData } from "../../workers/uploadReleaseWorker";
import type { Address } from "viem";
import { getUserIdsAndCheckIfArtist } from "../../queries/getUserIdsAndCheckIfArtist";
import { updateUsersArtistAccess } from "../../mutations/updateUserArtistAccess";
import {
  collectAllMissingCollaborators,
  collectUniqueCollaborators,
} from "./collectMissingCollaborators";
/**
 * Returns a list of missing collaborators for the given job.
 * To be inserted in the users table when creating or editing a release.
 */
export const fetchMissingCollaborators = async (
  jobData: UploadReleaseJobData | EditReleaseJobData,
): Promise<InsertUserParams[]> => {
  const collaboratorMap = collectUniqueCollaborators(jobData);
  const existingUserIds = new Set(
    await getUserIds(Object.keys(collaboratorMap)),
  );

  return collectAllMissingCollaborators(
    collaboratorMap,
    existingUserIds,
    jobData.isDev,
    jobData.userId as Address,
  );
};

/**
 * Fetches missing collaborators and mutates existing users to update isArtist and isC2Artist.
 * @param jobData
 * @returns a list of missing collaborators for the given job, to be inserted in the users table when creating or editing a release.
 */
export const fetchMissingCollaboratorsAndMutateExistingUsers = async (
  jobData: UploadReleaseJobData | EditReleaseJobData,
): Promise<InsertUserParams[]> => {
  const collaboratorMap = collectUniqueCollaborators(jobData);
  const existingUsers = new Set(
    await getUserIdsAndCheckIfArtist(Object.keys(collaboratorMap)),
  );

  const existingUserIds = new Set([...existingUsers].map((item) => item.id));

  const nonArtistIds = [...existingUsers]
    .filter((user) => !(user.isArtist && user.is_c2_artist))
    .map((user) => user.id);

  // mutate existing users to update isArtist and isC2Artist
  const updatedUserIds = await updateUsersArtistAccess(
    nonArtistIds,
    true,
    true,
  );

  return collectAllMissingCollaborators(
    collaboratorMap,
    existingUserIds,
    jobData.isDev,
    jobData.userId as Address,
  );
};
