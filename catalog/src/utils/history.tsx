// Components
import PressedRecord from "@/components/Pages/TrackDetail/History/events/PressedRecord";
import TransferredRecord from "@/components/Pages/TrackDetail/History/events/TransferredRecord";
import CreatedAuction from "@/components/Pages/TrackDetail/History/events/CreatedAuction";
import ApprovedV2Auction from "@/components/Pages/TrackDetail/History/events/ApprovedV2Auction";
import UpdatedAuction from "@/components/Pages/TrackDetail/History/events/UpdatedAuction";
import CanceledAuction from "@/components/Pages/TrackDetail/History/events/CanceledAuction";
import FinalizedAuction from "@/components/Pages/TrackDetail/History/events/FinalizedAuction";
import CreatedAsk from "@/components/Pages/TrackDetail/History/events/CreatedAsk";
import UpdatedAsk from "@/components/Pages/TrackDetail/History/events/UpdatedAsk";
import CanceledAsk from "@/components/Pages/TrackDetail/History/events/CanceledAsk";
import FilledAsk from "@/components/Pages/TrackDetail/History/events/FilledAsk";
import CreatedOffer from "@/components/Pages/TrackDetail/History/events/CreatedOffer";
import CanceledOffer from "@/components/Pages/TrackDetail/History/events/CanceledOffer";
import FinalizedOffer from "@/components/Pages/TrackDetail/History/events/FinalizedOffer";
import BurnedRecord from "@/components/Pages/TrackDetail/History/events/BurnedRecord";

// Utils
import { getAuctionSplitPercentageUi } from "./auctions";
import { getResaleRoyalty } from "./records";
import { formatDate } from "./date";

// Constants
import { DEAD_ADDR, ZERO_ADDR } from "@/constants/web3/web3";
import { zoraAddresses } from "@catalogworks/cdk-viem";
import {
  AUCTION_CANCELED,
  AUCTION_FINALIZED,
  OFFER_CANCELED,
  OFFER_FINALIZED,
  ASK_CANCELED,
  ASK_FINALIZED,
} from "@/constants/squidward";

// Types
import { ReactNode } from "react";
import { HistoryItemType } from "@/types/enums/historyItem";
import {
  Squidward_Token,
  Squidward_Token_Transfer_Event,
  Squidward_V1_Ask,
  Squidward_V1_Offer,
  Squidward_V2_Auction,
  Squidward_V2_Auction_Reserve_Price_Updated_Event,
  Squidward_V2_Bid,
  Squidward_V3_Ask,
  Squidward_V3_Ask_Price_Updated_Event,
  Squidward_V3_Auction,
  Squidward_V3_Auction_Bid,
  Squidward_V3_Auction_Price_Updated_Event,
} from "@/types/__generated__/hasura/types";
import {
  ApprovedV2AuctionEvent,
  CreatedAuctionEvent,
  CanceledAuctionEvent,
  CanceledAskEvent,
  CreatedAskEvent,
  FilledAskEvent,
  HistoryItem,
  HistoryMap,
  TransferEvent,
  UpdatedAuctionEvent,
  AuctionBidHistoryEvent,
  AuctionBidHistoryMap,
  FinalizedAuctionEvent,
  FinalizedOfferEvent,
  CreatedOfferEvent,
  CanceledOfferEvent,
} from "@/types/history";

const formatTransferEvent = (
  event: Squidward_Token_Transfer_Event,
): TransferEvent => {
  const { block_timestamp, block_number, from, to } = event;
  const type =
    from === ZERO_ADDR
      ? HistoryItemType.PRESSED_RECORD
      : [ZERO_ADDR, DEAD_ADDR].includes(to)
        ? HistoryItemType.BURNED_RECORD
        : HistoryItemType.TRANSFERRED_RECORD;
  return {
    date: formatDate(block_timestamp),
    type,
    blockNumber: block_number,
    prevOwner: from,
    newOwner: to,
  };
};

const formatV2AuctionApproved = (
  auction: Squidward_V2_Auction,
  token: Partial<Squidward_Token>,
): ApprovedV2AuctionEvent => {
  const {
    approved_at_block_number,
    approved_at_timestamp,
    curator_fee_percentage,
  } = auction;
  const resaleRoyalty = getResaleRoyalty(token);
  const auctionSplitPercentageUi = getAuctionSplitPercentageUi(
    curator_fee_percentage,
    resaleRoyalty,
    token.media?.prev_owner_slice,
    token.token_contract !== zoraAddresses["mainnet"]["Media"],
  );
  return {
    date: formatDate(approved_at_timestamp),
    type: HistoryItemType.APPROVED_AUCTION,
    blockNumber: approved_at_block_number,
    curator: auction.curator,
    auctionSplitPercentageUi,
  };
};

const formatAuctionUpdated = (
  auctionUpdatedEvent:
    | Squidward_V2_Auction_Reserve_Price_Updated_Event
    | Squidward_V3_Auction_Price_Updated_Event,
  currencyAddress: string,
  updatedBy: string,
): UpdatedAuctionEvent => {
  // @ts-ignore
  const { block_number, reserve_price, block_timestamp, timestamp } =
    auctionUpdatedEvent;
  return {
    date: formatDate(block_timestamp ?? timestamp),
    type: HistoryItemType.UPDATED_AUCTION,
    blockNumber: block_number,
    currencyAddress,
    reservePrice: reserve_price,
    updatedBy,
  };
};

const formatAuctionCreated = (
  auction: Squidward_V2_Auction | Squidward_V3_Auction,
  originalReservePrice = null,
): CreatedAuctionEvent => {
  const {
    created_at_timestamp,
    created_at_block_number,
    // @ts-ignore
    curator,
    currency_address,
    reserve_price,
    seller,
  } = auction;
  return {
    type: HistoryItemType.CREATED_AUCTION,
    blockNumber: created_at_block_number,
    date: formatDate(created_at_timestamp),
    curator: curator,
    currencyAddress: currency_address,
    seller,
    reservePrice: originalReservePrice ?? reserve_price,
  };
};

const formatAuctionCanceled = (
  auction: Squidward_V2_Auction | Squidward_V3_Auction,
): CanceledAuctionEvent => {
  const { canceled_at_timestamp, canceled_at_block_number, seller } = auction;
  return {
    date: formatDate(canceled_at_timestamp),
    type: HistoryItemType.CANCELED_AUCTION,
    blockNumber: canceled_at_block_number,
    canceledBy: seller,
  };
};

const formatAuctionBid = (
  bid: Squidward_V2_Bid | Squidward_V3_Auction_Bid,
  currencyAddress: string,
): AuctionBidHistoryEvent => {
  const { created_at_timestamp, created_at_block_number, amount, bidder } = bid;
  return {
    date: formatDate(created_at_timestamp, true),
    blockNumber: created_at_block_number,
    bidder,
    amount,
    currencyAddress,
  };
};

const getAuctionBidHistory = (
  auction: Squidward_V2_Auction | Squidward_V3_Auction,
  auctionBidMap: AuctionBidHistoryMap,
  addresses: Set<string>,
) => {
  // @ts-ignore
  const { v2_bids, v3_auction_bids, id: auctionId, currency_address } = auction;
  const bids = v2_bids ?? v3_auction_bids;
  bids.forEach((bid) => {
    if (!auctionBidMap[auctionId]) {
      auctionBidMap[auctionId] = [];
    }
    const auctionBidHistoryEvent = formatAuctionBid(bid, currency_address);
    auctionBidMap[auctionId].push(auctionBidHistoryEvent);
    addresses.add(bid.bidder.toLowerCase());
  });
};

const formatAuctionFinalized = (
  auction: Squidward_V2_Auction | Squidward_V3_Auction,
): FinalizedAuctionEvent => {
  const {
    id,
    currency_address,
    finalized_at_timestamp,
    finalized_at_block_number,
    current_bid_amount,
    winner,
  } = auction;
  return {
    date: formatDate(finalized_at_timestamp),
    type: HistoryItemType.FINALIZED_AUCTION,
    blockNumber: finalized_at_block_number,
    currencyAddress: currency_address,
    winner,
    lastBidAmount: current_bid_amount,
    auctionId: id,
  };
};

const formatAskCreated = (
  ask: Squidward_V1_Ask | Squidward_V3_Ask,
  originalPrice = null,
): CreatedAskEvent => {
  const {
    amount,
    seller,
    currency_address,
    created_at_block_number,
    created_at_timestamp,
  } = ask;
  return {
    date: formatDate(created_at_timestamp),
    type: HistoryItemType.CREATED_ASK,
    blockNumber: created_at_block_number,
    currencyAddress: currency_address,
    seller,
    price: originalPrice ?? amount,
  };
};

const formatAskCanceled = (
  ask: Squidward_V1_Ask | Squidward_V3_Ask,
): CanceledAskEvent => {
  const { seller, canceled_at_block_number, canceled_at_timestamp } = ask;
  return {
    date: formatDate(canceled_at_timestamp),
    type: HistoryItemType.CANCELED_ASK,
    blockNumber: canceled_at_block_number,
    seller,
  };
};

const formatAskFilled = (
  ask: Squidward_V1_Ask | Squidward_V3_Ask,
): FilledAskEvent => {
  const {
    amount,
    buyer,
    currency_address,
    finalized_at_block_number,
    finalized_at_timestamp,
  } = ask;
  return {
    date: formatDate(finalized_at_timestamp),
    type: HistoryItemType.FINALIZED_ASK,
    blockNumber: finalized_at_block_number,
    currencyAddress: currency_address,
    buyer,
    price: amount,
  };
};

const formatV3AskUpdated = (
  askUpdatedEvent: Squidward_V3_Ask_Price_Updated_Event,
  currencyAddress: string,
  seller: string,
): CreatedAskEvent => {
  const { amount, block_number, timestamp } = askUpdatedEvent;
  return {
    date: formatDate(timestamp),
    type: HistoryItemType.UPDATED_ASK,
    blockNumber: block_number,
    currencyAddress,
    price: amount,
    seller,
  };
};

const formatV1OfferCreated = (offer: Squidward_V1_Offer): CreatedOfferEvent => {
  const {
    amount,
    offerer,
    currency_address,
    created_at_block_number,
    created_at_timestamp,
    slice,
  } = offer;
  return {
    date: formatDate(created_at_timestamp),
    type: HistoryItemType.CREATED_OFFER,
    blockNumber: created_at_block_number,
    currencyAddress: currency_address,
    offerer,
    amount,
    slice,
  };
};

const formatV1OfferCanceled = (
  offer: Squidward_V1_Offer,
): CanceledOfferEvent => {
  const {
    amount,
    offerer,
    currency_address,
    canceled_at_block_number,
    canceled_at_timestamp,
  } = offer;
  return {
    date: formatDate(canceled_at_timestamp),
    type: HistoryItemType.CANCELED_OFFER,
    blockNumber: canceled_at_block_number,
    currencyAddress: currency_address,
    offerer,
    amount,
  };
};

const formatV1OfferFinalized = (
  offer: Squidward_V1_Offer,
): FinalizedOfferEvent => {
  const {
    amount,
    offerer,
    currency_address,
    finalized_at_block_number,
    finalized_at_timestamp,
  } = offer;
  return {
    date: formatDate(finalized_at_timestamp),
    type: HistoryItemType.FINALIZED_OFFER,
    blockNumber: finalized_at_block_number,
    currencyAddress: currency_address,
    offerer,
    amount,
  };
};

export const getHistoryItemIcon = (
  type: HistoryItemType,
): { alt: string; icon: string } => {
  switch (type) {
    case HistoryItemType.PRESSED_RECORD:
      return {
        alt: "Pressed",
        icon: "/assets/icons/nft/history/record-pressed.svg",
      };
    case HistoryItemType.BURNED_RECORD:
      return {
        alt: "Burned",
        icon: "/assets/icons/nft/history/record-burned.svg",
      };
    case HistoryItemType.TRANSFERRED_RECORD:
      return {
        alt: "Transfer",
        icon: "/assets/icons/nft/history/record-transferred.svg",
      };
    case HistoryItemType.CREATED_AUCTION:
      return {
        alt: "Auction created",
        icon: "/assets/icons/nft/history/auction-created.svg",
      };
    case HistoryItemType.APPROVED_AUCTION:
      return {
        alt: "Split request accepted",
        icon: "/assets/icons/nft/history/auction-split-accepted.svg",
      };
    case HistoryItemType.UPDATED_AUCTION:
      return {
        alt: "Auction updated",
        icon: "/assets/icons/nft/history/listing-updated.svg",
      };
    case HistoryItemType.CANCELED_AUCTION:
      return {
        alt: "Auction canceled",
        icon: "/assets/icons/nft/history/listing-canceled.svg",
      };
    case HistoryItemType.FINALIZED_AUCTION:
      return {
        alt: "Auction won",
        icon: "/assets/icons/nft/history/auction-won.svg",
      };
    case HistoryItemType.CREATED_ASK:
      return {
        alt: "Ask created",
        icon: "/assets/icons/nft/history/ask-created.svg",
      };
    case HistoryItemType.UPDATED_ASK:
      return {
        alt: "Ask updated",
        icon: "/assets/icons/nft/history/listing-updated.svg",
      };
    case HistoryItemType.CANCELED_ASK:
      return {
        alt: "Ask created",
        icon: "/assets/icons/nft/history/listing-canceled.svg",
      };
    case HistoryItemType.FINALIZED_ASK:
      return {
        alt: "Ask filled",
        icon: "/assets/icons/nft/history/record-sold.svg",
      };
    case HistoryItemType.CREATED_OFFER:
      return {
        alt: "Offer finalized",
        icon: "/assets/icons/nft/history/offer-created.svg",
      };
    case HistoryItemType.CANCELED_OFFER:
      return {
        alt: "Offer canceled",
        icon: "/assets/icons/nft/history/listing-canceled.svg",
      };
    case HistoryItemType.FINALIZED_OFFER:
      return {
        alt: "Offer finalized",
        icon: "/assets/icons/nft/history/record-sold.svg",
      };
  }
};

export const getHistoryItemText = (
  event: HistoryItem,
  getHandle: (address: string) => string,
): ReactNode => {
  switch (event.type) {
    case HistoryItemType.PRESSED_RECORD:
      return (
        <PressedRecord event={event as TransferEvent} getHandle={getHandle} />
      );
    case HistoryItemType.BURNED_RECORD:
      return (
        <BurnedRecord event={event as TransferEvent} getHandle={getHandle} />
      );
    case HistoryItemType.TRANSFERRED_RECORD:
      return (
        <TransferredRecord
          event={event as TransferEvent}
          getHandle={getHandle}
        />
      );
    case HistoryItemType.CREATED_AUCTION:
      return (
        <CreatedAuction
          event={event as CreatedAuctionEvent}
          getHandle={getHandle}
        />
      );
    case HistoryItemType.APPROVED_AUCTION:
      return (
        <ApprovedV2Auction
          event={event as ApprovedV2AuctionEvent}
          getHandle={getHandle}
        />
      );
    case HistoryItemType.UPDATED_AUCTION:
      return (
        <UpdatedAuction
          event={event as UpdatedAuctionEvent}
          getHandle={getHandle}
        />
      );
    case HistoryItemType.CANCELED_AUCTION:
      return (
        <CanceledAuction
          event={event as CanceledAuctionEvent}
          getHandle={getHandle}
        />
      );
    case HistoryItemType.FINALIZED_AUCTION:
      return (
        <FinalizedAuction
          event={event as FinalizedAuctionEvent}
          getHandle={getHandle}
        />
      );
    case HistoryItemType.CREATED_ASK:
      return (
        <CreatedAsk event={event as CreatedAskEvent} getHandle={getHandle} />
      );
    case HistoryItemType.UPDATED_ASK:
      return (
        <UpdatedAsk event={event as CreatedAskEvent} getHandle={getHandle} />
      );
    case HistoryItemType.CANCELED_ASK:
      return (
        <CanceledAsk event={event as CanceledAskEvent} getHandle={getHandle} />
      );
    case HistoryItemType.FINALIZED_ASK:
      return (
        <FilledAsk event={event as FilledAskEvent} getHandle={getHandle} />
      );
    case HistoryItemType.CREATED_OFFER:
      return (
        <CreatedOffer
          event={event as CreatedOfferEvent}
          getHandle={getHandle}
        />
      );
    case HistoryItemType.CANCELED_OFFER:
      return (
        <CanceledOffer
          event={event as CanceledOfferEvent}
          getHandle={getHandle}
        />
      );
    case HistoryItemType.FINALIZED_OFFER:
      return (
        <FinalizedOffer
          event={event as FinalizedOfferEvent}
          getHandle={getHandle}
        />
      );
  }
  return null;
};

export const addToHistoryMap = (history: HistoryMap, event: HistoryItem) => {
  history[event.blockNumber] = event;
};

export const addToAddressSet = (
  existingAddresses: Set<string>,
  newAddresses: string[],
) => {
  newAddresses.forEach((address) =>
    existingAddresses.add(address.toLowerCase()),
  );
};

const getTransferHistory = (
  transfers: Squidward_Token_Transfer_Event[],
  history: HistoryMap,
  addresses: Set<string>,
) => {
  const ignorableAddresses = [
    zoraAddresses["mainnet"]["AsksV1_1"],
    zoraAddresses["mainnet"]["AuctionHouse"],
    zoraAddresses["mainnet"]["ReserveAuctionCoreEth"],
  ];
  transfers.forEach((transfer) => {
    if (
      transfer &&
      !ignorableAddresses.includes(transfer.from) &&
      !ignorableAddresses.includes(transfer.to)
    ) {
      const event = formatTransferEvent(transfer);
      addToHistoryMap(history, event);
      addToAddressSet(addresses, [
        event.prevOwner.toLowerCase(),
        event.newOwner.toLowerCase(),
      ]);
    }
  });
};

export const getV2AuctionHistory = (
  token: Partial<Squidward_Token>,
  auctionBidMap: AuctionBidHistoryMap,
  history: HistoryMap,
  addresses: Set<string>,
) => {
  token.v2auctions.forEach((auction) => {
    const auctionCreatedEvent = formatAuctionCreated(auction);
    addToHistoryMap(history, auctionCreatedEvent);
    addresses.add(auction.seller.toLowerCase());

    const auctionisCurated = auction.curator !== auction.seller;

    if (auctionisCurated && auction.approved) {
      const approved = formatV2AuctionApproved(auction, token);
      addToHistoryMap(history, approved);
      addresses.add(auction.curator.toLowerCase());
    }
    // if (auction.v2_auction_reserve_price_updated_events.length) {
    //   auction.v2_auction_reserve_price_updated_events.forEach(
    //     (priceUpdatedEvent) => {
    //       const updated = formatAuctionUpdated(
    //         priceUpdatedEvent,
    //         auction.currency_address,
    //         auction.seller
    //       )
    //       addToHistoryMap(history, updated)
    //     }
    //   )
    // }
    if (auction.status === AUCTION_CANCELED) {
      const event = formatAuctionCanceled(auction);
      addToHistoryMap(history, event);
    } else if (auction.status === AUCTION_FINALIZED) {
      getAuctionBidHistory(auction, auctionBidMap, addresses);
      const finalized = formatAuctionFinalized(auction);
      addToHistoryMap(history, finalized);
      addresses.add(auction.winner.toLowerCase());
    }
  });
};
export const getV3AuctionHistory = (
  auctions: Squidward_V3_Auction[],
  auctionBidMap: AuctionBidHistoryMap,
  history: HistoryMap,
  addresses: Set<string>,
) => {
  auctions.forEach((auction) => {
    const auctionWasUpdated = auction.v3_auction_price_updated_events.length;
    const originalReservePrice = auctionWasUpdated
      ? auction.v3_auction_price_updated_events[0].prev_amount
      : null;
    const auctionCreatedEvent = formatAuctionCreated(
      auction,
      originalReservePrice,
    );
    addToHistoryMap(history, auctionCreatedEvent);
    addresses.add(auctionCreatedEvent.seller.toLowerCase());

    if (auctionWasUpdated) {
      auction.v3_auction_price_updated_events.forEach((priceUpdatedEvent) => {
        const updated = formatAuctionUpdated(
          priceUpdatedEvent,
          auction.currency_address,
          auction.seller,
        );
        addToHistoryMap(history, updated);
      });
    }

    if (auction.status === AUCTION_CANCELED) {
      const event = formatAuctionCanceled(auction);
      addToHistoryMap(history, event);
    } else if (auction.status === AUCTION_FINALIZED) {
      getAuctionBidHistory(auction, auctionBidMap, addresses);
      const finalized = formatAuctionFinalized(auction);
      addToHistoryMap(history, finalized);
      addresses.add(auction.winner.toLowerCase());
    }
  });
};

export const getV1AskHistory = (
  asks: Squidward_V1_Ask[],
  history: HistoryMap,
  addresses: Set<string>,
) => {
  asks.forEach((ask) => {
    if (ask.created_at_block_number) {
      const askCreatedEvent = formatAskCreated(ask);
      addToHistoryMap(history, askCreatedEvent);
      addresses.add(ask.seller.toLowerCase());
    }
    if (ask.status === ASK_CANCELED) {
      const askCanceledEvent = formatAskCanceled(ask);
      addToHistoryMap(history, askCanceledEvent);
    }
    // else if (ask.status === ASK_FINALIZED) {
    //   const askFilledEvent = formatAskFilled(ask)
    //   addToHistoryMap(history, askFilledEvent)
    //   addresses.add(ask.buyer.toLowerCase())
    // }
  });
};

export const getV3AskHistory = (
  asks: Squidward_V3_Ask[],
  history: HistoryMap,
  addresses: Set<string>,
) => {
  asks.forEach((ask) => {
    const askWasUpdated = ask.v3_ask_price_updated_events.length;
    const originalAskPrice = askWasUpdated
      ? ask.v3_ask_price_updated_events[0].prev_amount
      : null;
    const askCreatedEvent = formatAskCreated(ask, originalAskPrice);
    addToHistoryMap(history, askCreatedEvent);
    addresses.add(ask.seller.toLowerCase());

    if (askWasUpdated) {
      ask.v3_ask_price_updated_events.forEach((updatedEvent) => {
        const priceUpdatedEvent = formatV3AskUpdated(
          updatedEvent,
          ask.currency_address,
          ask.seller,
        );
        addToHistoryMap(history, priceUpdatedEvent);
      });
    }

    if (ask.status === ASK_CANCELED) {
      const askCanceledEvent = formatAskCanceled(ask);
      addToHistoryMap(history, askCanceledEvent);
    } else if (ask.status === ASK_FINALIZED) {
      const askFilledEvent = formatAskFilled(ask);
      addToHistoryMap(history, askFilledEvent);
      addresses.add(ask.buyer.toLowerCase());
    }
  });
};

export const getV1OfferHistory = (
  offers: Squidward_V1_Offer[],
  history: HistoryMap,
  addresses: Set<string>,
) => {
  offers.forEach((offer) => {
    const offerCreatedEvent = formatV1OfferCreated(offer);
    addToHistoryMap(history, offerCreatedEvent);
    addresses.add(offer.offerer.toLowerCase());

    if (offer.status === OFFER_CANCELED) {
      const offerCanceledEvent = formatV1OfferCanceled(offer);
      addToHistoryMap(history, offerCanceledEvent);
    } else if (offer.status === OFFER_FINALIZED) {
      const offerFinalizedEvent = formatV1OfferFinalized(offer);
      addToHistoryMap(history, offerFinalizedEvent);
    }
  });
};

export const getTokenHistory = (
  token: Partial<Squidward_Token>,
  fetchUserInfoByAddresses: (addresses: string[]) => void,
): { squidwardHistory: HistoryItem[]; auctionBidMap: AuctionBidHistoryMap } => {
  if (!token) return { squidwardHistory: null, auctionBidMap: null };

  const historyMap: HistoryMap = {}; // cronological event history
  const addresses = new Set<string>(); // unique addresses to fetch user details for
  const auctionBidMap: AuctionBidHistoryMap = {}; // auctionBidEvents sorted chronologically indexed by auctionId

  getTransferHistory(token.token_transfer_events, historyMap, addresses);
  getV1AskHistory(token.v1asks, historyMap, addresses);
  getV3AskHistory(token.v3asks, historyMap, addresses);
  getV1OfferHistory(token.v1offers, historyMap, addresses);
  getV2AuctionHistory(token, auctionBidMap, historyMap, addresses);
  getV3AuctionHistory(token.v3auctions, auctionBidMap, historyMap, addresses);
  fetchUserInfoByAddresses(Array.from(addresses));
  return {
    squidwardHistory: Object.values(historyMap).reverse(),
    auctionBidMap,
  };
};
