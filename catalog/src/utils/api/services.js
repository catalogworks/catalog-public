// ! this is only for requests made on API-side
import { hasuraGraphql } from "./gql";
import { HASURA_QUERY_ERR } from "@/constants/errors";

const getHeaders = (bearer, isAdmin = false, role) => {
  let additionalHeaders = {};
  if (bearer) {
    additionalHeaders["Authorization"] = bearer;
  }
  if (isAdmin) {
    additionalHeaders["X-Hasura-Admin-Secret"] =
      process.env.X_HASURA_ADMIN_SECRET;
  }
  if (role) {
    additionalHeaders["x-hasura-role"] = role;
  }
  return additionalHeaders;
};

export const makeGqlRequestApi = async (
  query,
  vars,
  { bearer = null, isAdmin = false, role = undefined } = {},
) => {
  try {
    const headers = getHeaders(bearer, isAdmin, role);
    const client = hasuraGraphql(headers);
    return await client.request(query, { ...vars });
  } catch (err) {
    HASURA_QUERY_ERR.errors = {
      gql: { ...err },
    };
    console.error("makeGqlRequest", { err, HASURA_QUERY_ERR });
    throw HASURA_QUERY_ERR;
  }
};
