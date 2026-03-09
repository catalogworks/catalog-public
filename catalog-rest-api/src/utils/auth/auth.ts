import type { Context } from "elysia";
import { ADMIN_KEY } from "../../config/admin";
import { extractUserFromJWT } from "./jwt";

type Headers = Context["headers"];
type Set = Context["set"];

/**
 * AuthParams interface
 * @param headers - headers object from the request
 * @param set - set object to be populated with status code
 * @param user - optional user object to be populated with the user id
 * @param artistOrLabelCheck - optional boolean to check if user is an artist or label
 * @param adminOnly - optional boolean to check if bearer token is an admin key
 * @param secret - optional secret for gating specific endpoints
 */
export interface AuthParams {
  headers: Headers;
  set: Set;
  user?: { id: string; isAdmin?: boolean };
  artistOrLabelCheck?: boolean;
  adminOnly?: boolean;
  secret?: {
    name: string;
    key: string;
  };
}

/**
 *  beforeEach handler for authenticating requests with a bearer token (Catalog JWT or Admin Key)
 * @param authParams - params for authentication
 * @returns - error object if authentication fails
 */
export const authenticate = (authParams: AuthParams) => {
  if (!authParams.headers.authorization) {
    authParams.set.status = 401;
    return {
      error: "Unauthorized, missing bearer token",
    };
  }

  const token = authParams.headers.authorization.split(" ")[1];

  if (token === ADMIN_KEY && authParams.adminOnly) {
    // do nothing
    return;
  }

  if (authParams.secret) {
    const { key, name } = authParams.secret;
    if (authParams.headers["x-secret-key"] !== key) {
      authParams.set.status = 401;
      return {
        error: `Unauthorized, invalid ${name} secret`,
      };
    }
  }

  if (token !== ADMIN_KEY) {
    if (authParams.adminOnly) {
      authParams.set.status = 401;
      return {
        error: "Unauthorized, invalid admin token",
      };
    }
    // validate token
    const extractedUser = extractUserFromJWT(token);
    if (!extractedUser || !extractedUser.id) {
      authParams.set.status = 401;
      return {
        error: "Unauthorized, invalid token",
      };
    }

    if (
      authParams.artistOrLabelCheck &&
      !extractedUser.isArtist &&
      !extractedUser.is_label
    ) {
      authParams.set.status = 401;
      return {
        error: "Unauthorized, user is not an artist or label",
      };
    }

    if (authParams.user) {
      authParams.user.id = extractedUser.id;
      authParams.user.isAdmin = extractedUser.isAdmin;
    }
  } else {
    authParams.set.status = 401;
    return {
      error: "Unauthorized, invalid token",
    };
  }
};
