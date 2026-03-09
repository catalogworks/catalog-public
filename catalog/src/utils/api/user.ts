// Constants
import { RESTRICTED_HANDLES } from "@/constants/user";
import {
  RESTRICTED_HANDLE_ERR,
  USER_ALREADY_EXISTS_ERR,
  HASURA_QUERY_ERR,
} from "@/constants/errors";

// GQL
import { makeGqlRequest } from "@/utils/services";
import { makeGqlRequestApi } from "@/utils/api/services";

import {
  CHECK_USER_INFO_FOR_UNIQUENESS,
  GET_USER_BY_ID,
  GET_USER_PROFILE_BY_ID,
  GET_USER_PROFILE_BY_HANDLE,
  GET_USER_PROFILE_BY_HANDLE_OR_ID,
  GET_MINIMAL_USER_BY_ID,
  GET_USER_BY_HANDLE,
  GET_MINIMAL_USER_BY_HANDLE,
} from "@/gql/queries";
import {
  GetUserProfileByHandleOrIdQuery,
  Users,
} from "@/types/__generated__/hasura/types";

// Contains email address (only used when a user is logging in)
export const getUserByIdWithBearer = async (
  id: string,
  options = { minimal: true, bearer: undefined },
) => {
  const QUERY = options.minimal ? GET_MINIMAL_USER_BY_ID : GET_USER_BY_ID;
  const user = await makeGqlRequestApi(
    QUERY,
    { id },
    { bearer: options.bearer },
  )
    .then((data) => data.users_by_pk)
    .catch((err) => {
      console.error(err);
      throw HASURA_QUERY_ERR;
    });
  return user;
};

// Contains email address
export const getUserByHandle = async (handle, { minimal = false }) => {
  const QUERY = minimal ? GET_MINIMAL_USER_BY_HANDLE : GET_USER_BY_HANDLE;

  const user = await makeGqlRequest(QUERY, { handle })
    .then((data) => data.catalog_users[0])
    .catch((err) => {
      console.error(err);
      throw HASURA_QUERY_ERR;
    });
  return user;
};

// Omits email
export const getUserProfileById = async (id) => {
  const user = await makeGqlRequest(GET_USER_PROFILE_BY_ID, { id })
    .then((data) => data.users_by_pk)
    .catch((err) => {
      console.error(err);
      throw HASURA_QUERY_ERR;
    });
  return user;
};

// Omits email
export const getUserProfileByHandle = async (handle) => {
  const user = await makeGqlRequest(GET_USER_PROFILE_BY_HANDLE, { handle })
    .then((data) => data.catalog_users[0])
    .catch((err) => {
      console.error(err);
      throw HASURA_QUERY_ERR;
    });
  return user;
};

// Omits email
export const getUserByHandleOrId = async (
  handleOrId: string,
): Promise<Users> => {
  try {
    const user: GetUserProfileByHandleOrIdQuery = await makeGqlRequest(
      GET_USER_PROFILE_BY_HANDLE_OR_ID,
      {
        handleOrId,
      },
    );

    return user.catalog_users[0] as Users;
  } catch (e) {
    console.error(e);
    throw HASURA_QUERY_ERR;
  }
};

export const getuserByHandleOrIdFetcher = async ({ queryKey }) => {
  try {
    const [query, handleOrId] = queryKey;
    const res = await makeGqlRequest(query, {
      handleOrId,
    });

    return res as GetUserProfileByHandleOrIdQuery;
  } catch (e) {
    console.error(e);
    throw HASURA_QUERY_ERR;
  }
};

/*
 *
 * Throws RESTRICTED_HANDLE_ERR and USER_ALREADY_EXISTS_ERR
 *
 */

export const validateUserUpdateRequest = async (user) => {
  if (RESTRICTED_HANDLES.includes(user.handle)) throw RESTRICTED_HANDLE_ERR;

  const { catalog_users: users } = await makeGqlRequest(
    CHECK_USER_INFO_FOR_UNIQUENESS,
    {
      id: user.id,
      handle: user.handle,
    },
  );

  // Prevent updates where the requested handle/email are in use by another user
  const userPreUpdate = users.find((u) => u.id === user.id);
  const userWithDesiredHandle = users.find((u) => u.handle === user.handle);

  const handleTaken =
    userWithDesiredHandle && userWithDesiredHandle.id !== userPreUpdate.id;

  // @ts-ignore
  if (handleTaken) USER_ALREADY_EXISTS_ERR.errors.handle_taken = true;

  if (handleTaken) {
    console.error("validateUserUpdateRequest: this handle is already taken");
    throw USER_ALREADY_EXISTS_ERR;
  }

  return;
};

export const generateHandle = (displayName) => {
  // TODO - handle collisions
  const handle = displayName.split(" ").join("-");
  return handle.toLowerCase();
};
