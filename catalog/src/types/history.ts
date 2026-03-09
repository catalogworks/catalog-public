import { HistoryItemType } from "@/types/enums/historyItem";

export type HistoryItem =
  | TransferEvent
  | CreatedAuctionEvent
  | ApprovedV2AuctionEvent
  | UpdatedAuctionEvent
  | CanceledAuctionEvent
  | FinalizedAuctionEvent
  | CreatedAskEvent
  | CanceledAskEvent
  | FilledAskEvent
  | CreatedOfferEvent
  | CanceledOfferEvent
  | FinalizedOfferEvent;

export type HistoryEvent = {
  date: string;
  type: HistoryItemType;
  blockNumber: number;
};

export type TransferEvent = HistoryEvent & {
  prevOwner: string;
  newOwner: string;
};

export type CreatedAuctionEvent = HistoryEvent & {
  curator?: string;
  currencyAddress: string;
  reservePrice: bigint;
  seller: string;
};

export type ApprovedV2AuctionEvent = HistoryEvent & {
  curator: string;
  auctionSplitPercentageUi: string;
};

export type UpdatedAuctionEvent = HistoryEvent & {
  currencyAddress: string;
  reservePrice: bigint;
  updatedBy: string;
};

export type CanceledAuctionEvent = HistoryEvent & {
  canceledBy: string;
};

export type FinalizedAuctionEvent = HistoryEvent & {
  auctionId: string;
  currencyAddress: string;
  winner: string;
  lastBidAmount?: bigint;
};

export type AuctionBidHistoryEvent = {
  date: string;
  blockNumber: number;
  bidder: string;
  amount: bigint;
  currencyAddress: string;
};

export type CreatedOfferEvent = HistoryEvent & {
  offerer: string;
  amount: bigint;
  currencyAddress: string;
  slice: bigint;
};

export type CanceledOfferEvent = HistoryEvent & {
  offerer: string;
  amount: bigint;
  currencyAddress: string;
};

export type FinalizedOfferEvent = HistoryEvent & {
  offerer: string;
  amount: bigint;
  currencyAddress: string;
};

export type CreatedAskEvent = HistoryEvent & {
  seller: string;
  currencyAddress: string;
  price: bigint;
};

export type CanceledAskEvent = HistoryEvent & {
  seller: string;
};

export type FilledAskEvent = HistoryEvent & {
  buyer: string;
  currencyAddress: string;
  price: bigint;
};

export type AuctionBidHistoryMap = {
  [auctionId: string]: AuctionBidHistoryEvent[];
};

export type HistoryMap = {
  [id: string]: HistoryItem;
};
