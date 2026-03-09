// Utils
import { generateUniqueHandle } from "../slug/generateHandle";

// Types
import type { InsertUserParams } from "../../types/gql/mutations/insertUsers";
import type { Collaborator } from "../../types/validation/uploadJobData";
import type { Address } from "viem";

export const toInsertUserParams = (
  collaborator: Collaborator,
  isDev: boolean,
  invitedBy?: Address,
): InsertUserParams => {
  const id = collaborator.collaboratorId.toLowerCase();
  return {
    id,
    email: collaborator.email, // potentially missing (for external wallet addresses)
    name: collaborator.name || id,
    handle: collaborator.name ? generateUniqueHandle(collaborator.name) : id, // need to ensure that this does not exist afterwards
    isArtist: true,
    is_c2_artist: true,
    invited_by: invitedBy,
    is_dev: isDev,
    picture_uri: collaborator.pictureUri,
    background_uri: collaborator.pictureUri,
  };
};
