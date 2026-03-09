import JSONbig from "json-bigint";
import { GraphQLClient } from "graphql-request";

export const queryIndexer = async (query, variables) => {
  const jsonSerializer = JSONbig({ useNativeBigInt: true });
  const graphQLClient = new GraphQLClient(process.env.GQL_ENDPOINT, {
    jsonSerializer,
  });
  try {
    return await graphQLClient.request({
      document: query,
      variables: { ...variables },
    });
  } catch (err) {
    console.error(err);
  }
};
