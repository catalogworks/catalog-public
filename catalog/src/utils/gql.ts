import { GraphQLClient } from "graphql-request";

export const hasuraGraphql = (headers = {}) =>
  new GraphQLClient(
    process.env.GQL_ENDPOINT || "https://catalog.hasura.app/v1/graphql",
    { headers },
  );
