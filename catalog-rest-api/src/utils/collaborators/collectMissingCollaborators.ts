import { toInsertUserParams } from "../mutation/users";
import type { Collaborator } from "../../types/validation/uploadJobData";
import type { EditReleaseJobData } from "../../workers/editReleaseWorker";
import type { UploadReleaseJobData } from "../../workers/uploadReleaseWorker";
import type { Address } from "viem";

export type CollaboratorMap = { [id: string]: Collaborator };

/**
 * Returns a map from collaboratorId -> Collaborator for all unique
 * collaborators in the job data.
 */
export const collectUniqueCollaborators = (
  jobData: UploadReleaseJobData | EditReleaseJobData,
): CollaboratorMap => {
  const collaboratorMap: CollaboratorMap = {};

  for (const c of jobData.collaborators) {
    const id = c.collaboratorId.toLowerCase();
    collaboratorMap[id] = c;
  }

  for (const track of jobData.tracks) {
    for (const c of track.collaborators) {
      const id = c.collaboratorId.toLowerCase();
      collaboratorMap[id] = c;
    }
  }

  return collaboratorMap;
};

/**
 * Helper for determining missing collaborators from a mapping of
 * ids -> collaborators and existing user ids
 */
export const collectAllMissingCollaborators = (
  collaboratorMap: CollaboratorMap,
  existingUserIds: Set<string>,
  isDev: boolean,
  invitedBy?: Address,
) => {
  const collaboratorIds = Object.keys(collaboratorMap);
  // Create a set of fetched user IDs for quick lookup
  // Determine missing collaborators
  const missingCollaborators = collaboratorIds.filter(
    (collaboratorId) => !existingUserIds.has(collaboratorId),
  );

  // Get the missing collaborator objects
  const missingCollaboratorObjects = missingCollaborators.map(
    (collaboratorId) => collaboratorMap[collaboratorId],
  );
  return missingCollaboratorObjects.map((collaborator) =>
    toInsertUserParams(collaborator, isDev, invitedBy),
  );
};
