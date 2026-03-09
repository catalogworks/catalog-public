// * This is for client-side requests only
// Utils
import axios, { Method } from "axios";
import { getJWT } from "./auth";
import { getBearerToken } from "@/utils/auth";

// GQL
import { hasuraGraphql } from "./gql";

// Constants
import { HASURA_QUERY_ERR } from "@/constants/errors";

/**
 * Request wrapper for all request types (GET, POST, PUT, DELETE, etc).
 *
 * Please use the other methods below:
 *
 *   "fetchCollection()" or "saveDocument()"
 *
 * @param {!Object} config The request configuration.
 * @param {string} config.url The URL for the request.
 * @param {string} config.method The method (GET, POST, etc) for the request.
 * @param {!Object} config.payload Optional request payload.
 * @return {!Promise} Promise containing the axios response.
 */
export const makeRequest = async ({ url, method = "GET", payload = {} }) => {
  const jwt = getJWT();
  const body = method === "GET" ? undefined : JSON.stringify(payload);

  const res = await fetch(url, {
    method,
    headers: decorateHeaders(jwt),
    body,
  });

  if (res.ok) {
    return await res.json();
  }

  // Response not ok
  await res
    .json()
    // the status was not ok and there is no json body
    .catch((err) => {
      throw new Error(res.statusText);
    })
    // the status was not ok but there is a json body
    .then((json) => {
      console.error("res error", { json });
      throw json;
    });
};

/**
 * Decorates the headers for a request.
 * @param {string} token The jwt token.
 * @return {!Object} The decorated headers object.
 */
const decorateHeaders = (token: string) => {
  const contentType = "application/json";

  const headers = {
    Authorization: token ? `Bearer ${token}` : null,
    "Content-Type": contentType,
    Environment: "production",
  };

  return headers;
};

export const makeGqlRequest = async (query, vars) => {
  try {
    const headers = getAdditionalHeaders();
    const client = hasuraGraphql(headers);
    return await client.request(query, { ...vars });
  } catch (err) {
    // @ts-ignore
    HASURA_QUERY_ERR.errors = {
      gql: { ...err },
    };
    console.error("makeGqlRequest", { err, HASURA_QUERY_ERR });
    throw HASURA_QUERY_ERR;
  }
};

export const querySquidwardForCnft = async (query, vars) => {
  try {
    const data = await hasuraGraphql().request(query, { ...vars });
    if (data?.squidward_?.cnft) {
      return data;
    }
  } catch (err) {
    console.error("querySquidwardForCnft", { err });
    throw new Error("querySquidwardForCnft broken ruh roh");
  }
};

export const getRemoteAPIURL = (route: string): string => {
  return process.env.REST_API_URL + route;
};

export const makeAxiosRequest = async (
  url: string,
  {
    method = "GET" as Method,
    payload = {},
    onUploadProgress = (percent: number) => percent,
  },
) => {
  const jwt = getJWT();

  const axiosConfig = {
    crossDomain: true,
    method,
    url,
    data: payload,
    headers: {
      ...decorateHeaders(jwt),
    },
    onUploadProgress: (progressEvent) => {
      const percentCompleted = Math.round(
        (progressEvent.loaded * 100) / progressEvent.total,
      );
      onUploadProgress(percentCompleted);
    },
  };
  return await axios(axiosConfig);
};

// Gets additional headers such as auth headers
const getAdditionalHeaders = () => {
  const additionalHeaders = {};
  let bearer;

  if (typeof window !== "undefined") {
    // Get bearer on client
    bearer = getBearerToken();
  }

  if (bearer) {
    // If bearer exists, add it to the auth header
    additionalHeaders["Authorization"] = bearer;
  }

  additionalHeaders["Environment"] = "production";
  return additionalHeaders;
};
