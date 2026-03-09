import { GraphQLClient } from "graphql-request";

export const hasuraGraphql = (additionalHeaders = {}) =>
  new GraphQLClient(process.env.GQL_ENDPOINT, {
    headers: {
      ...additionalHeaders,
    },
  });

export default hasuraGraphql;
