// Utils
import { GraphQLClient, gql } from "graphql-request";

// Types
import type { SubsquidStatusData } from "@/hooks/useSquidProcessorStatus";
import type { NextApiRequest, NextApiResponse } from "next";

const squidwardClient = new GraphQLClient(process.env.SQUIDWARD_ENDPOINT, {
  headers: {
    "x-hasura-admin-secret": process.env.SQUIDWARD_HASURA_ADMIN_SECRET,
  },
});

const INDEXER_PROCESSORS_QUERY = gql`
  query GetStatuses {
    zorav1_status {
      height
    }
    zorav1_hot_block(order_by: { height: desc }, limit: 1) {
      height
      hash
    }
    zorav2_status {
      height
    }
    zorav2_hot_block(order_by: { height: desc }, limit: 1) {
      height
      hash
    }
    zorav3_status {
      height
    }
    zorav3_hot_block(order_by: { height: desc }, limit: 1) {
      height
      hash
    }
    zorav3auctions_status {
      height
    }
    zorav3auctions_hot_block(order_by: { height: desc }, limit: 1) {
      height
      hash
    }
    catalog_status {
      height
    }
    catalog_hot_block(order_by: { height: desc }, limit: 1) {
      height
      hash
    }
    tokens_status {
      height
    }
    tokens_hot_block(order_by: { height: desc }, limit: 1) {
      height
      hash
    }
  }
`;

async function fetchIndexerProcessors() {
  const data: SubsquidStatusData = await squidwardClient.request(
    INDEXER_PROCESSORS_QUERY,
  );
  return [
    {
      name: "zorav1",
      data: data.zorav1_status,
      hot: data.zorav1_hot_block,
      id: 0,
    },
    {
      name: "zorav2",
      data: data.zorav2_status,
      hot: data.zorav2_hot_block,
      id: 1,
    },
    {
      name: "zorav3",
      data: data.zorav3_status,
      hot: data.zorav3_hot_block,
      id: 2,
    },
    {
      name: "zorav3auctions",
      data: data.zorav3auctions_status,
      hot: data.zorav3auctions_hot_block,
      id: 3,
    },
    {
      name: "catalog",
      data: data.catalog_status,
      hot: data.catalog_hot_block,
      id: 4,
    },
    {
      name: "tokens",
      data: data.tokens_status,
      hot: data.tokens_hot_block,
      id: 5,
    },
  ];
}

export const revalidate = 0;

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  try {
    const data = await fetchIndexerProcessors();
    return res.status(200).json(data);
  } catch (error) {
    console.error({ error });
    return res.status(500).json({ error: error.message });
  }
}
