import { LATEST, OLDEST, A_Z, Z_A } from "@/constants/nav";

const ORDER_BY = {
  users: {
    [LATEST]: { created_at: "desc" },
    [OLDEST]: { created_at: "asc" },
    [A_Z]: { name: "asc" },
    [Z_A]: { name: "desc" },
  },
  records: {
    [LATEST]: { created_at: "desc" },
    [OLDEST]: { created_at: "asc" },
    [A_Z]: { title: "asc" },
    [Z_A]: { title: "desc" },
  },
  tokens: {
    [LATEST]: { mintTransferEvent: { blockNumber: "desc" } },
    [OLDEST]: { mintTransferEvent: { blockNumber: "asc" } },
  },
};

export const getOrderBy = (type: string, sorting: string): object =>
  ORDER_BY[type][sorting] ?? ORDER_BY[type][LATEST];

export const LATEST_ORDER_BY_AUCTIONS = [
  {
    currentV3Auction_aggregate: {
      max: { expected_end_timestamp: "asc_nulls_last" },
    },
  },
  {
    currentV2Auction_aggregate: {
      max: { expected_end_timestamp: "asc_nulls_last" },
    },
  },
  { created_at_block_number: "desc_nulls_last" },
];

export const EARLIEST_ORDER_BY_AUCTIONS = [
  {
    currentV3Auction_aggregate: {
      max: { expected_end_timestamp: "asc_nulls_last" },
    },
  },
  {
    currentV2Auction_aggregate: {
      max: { expected_end_timestamp: "asc_nulls_last" },
    },
  },
  { created_at_block_number: "asc_nulls_last" },
];

export const LATEST_BLOCK_ORDER_BY = [
  { created_at_block_number: "desc_nulls_last" },
];

export const EARLIEST_BLOCK_ORDER_BY = [
  { created_at_block_number: "asc_nulls_last" },
];
