// Hooks
import useAuctionCountdown from "@/hooks/useAuctionCountdown";
import { useUserDetails } from "./useUserDetails";
import { useCurrency } from "./useCurrency";
import { useEffect } from "react";

// Utils
import {
  getAuctionSplitPercentageUi,
  getCurrentAuction,
  getHasV3Auction,
} from "@/utils/auctions";
import { formatAmountWithSymbol } from "@/utils/bigNum";

// Constants
import { AUCTION_ACTIVE, V3_AUCTION_CREATED } from "@/constants/squidward";
import { zoraAddresses } from "@catalogworks/cdk-viem";

// Types
import {
  Squidward_Token,
  Squidward_V2_Auction,
  Squidward_V2_Bid,
  Squidward_V3_Auction,
  Squidward_V3_Auction_Bid,
} from "@/types/__generated__/hasura/types";
import { RecursivePartial } from "@/types/misc";
import { Currency } from "@/types/web3";
import { getResaleRoyalty } from "@/utils/records";

type CurrentAuctionDetails = {
  auction: RecursivePartial<Squidward_V2_Auction | Squidward_V3_Auction>;
  auctionEndingSoon: boolean;
  auctionIsOver: boolean;
  bids: Partial<Squidward_V2_Bid | Squidward_V3_Auction_Bid>[];
  countdown: string;
  auctionSplitPercentageUi: string;
  curatorHandle: string;
  currency: Currency;
  isV3Auction: boolean;
  formattedCurrentBid: string;
  formattedReservePrice: string;
  sellerHandle: string;
  showAcceptSplitRequestButton: boolean;
  showAuctionPending: boolean;
  showPlaceBidButton: boolean;
  userIsCurator: boolean;
  userIsHighestBidder: boolean;
  userIsSeller: boolean;
  userIsWinner: boolean;
  winner: string;
  winnerHandle: string;
};

export const useAuctions = (
  token: RecursivePartial<Squidward_Token>,
  userId?: string,
): CurrentAuctionDetails => {
  const v2Auction = token?.currentV2Auction[0];
  const v3Auction = token?.currentV3Auction[0];
  const isV3Auction = getHasV3Auction(token);
  const auction = getCurrentAuction(token);

  const {
    currency_address,
    current_bidder: currentBidder,
    current_bid_amount: currentBidAmount,
    reserve_price: reservePrice,
    expected_end_timestamp: expectedEndTimestamp,
    seller,
    status,
  } = auction || {};
  const { v3_auction_bids } = v3Auction || {};
  const { approved, curator, v2_bids } = v2Auction || {};
  const bids = isV3Auction ? v3_auction_bids : v2_bids;

  const { currency } = useCurrency(currency_address);
  const { countdown, auctionEndingSoon, auctionIsOver } =
    useAuctionCountdown(expectedEndTimestamp);

  const formattedCurrentBid = formatAmountWithSymbol(
    currentBidAmount,
    currency,
  );
  const formattedReservePrice = formatAmountWithSymbol(reservePrice, currency);
  const winner = auctionIsOver ? currentBidder : null;

  const userIsSeller = seller && seller.toLowerCase() === userId?.toLowerCase();
  const userIsCurator =
    curator && curator.toLowerCase() === userId?.toLowerCase() && !userIsSeller;
  const userIsHighestBidder =
    currentBidder && currentBidder.toLowerCase() === userId?.toLowerCase();
  const userIsWinner = auctionIsOver && userIsHighestBidder;

  const showAcceptSplitRequestButton = userIsCurator && !approved;
  const showAuctionPending =
    !isV3Auction && !userIsSeller && !userIsCurator && !approved;
  const showPlaceBidButton =
    !userIsSeller &&
    !userIsCurator &&
    !auctionIsOver &&
    !userIsHighestBidder &&
    ([V3_AUCTION_CREATED, AUCTION_ACTIVE].includes(status) || approved);

  const resaleRoyalty = getResaleRoyalty(token);
  const prevOwnerBidShare = token?.media?.prev_owner_slice ?? "0";
  const auctionSplitPercentageUi = getAuctionSplitPercentageUi(
    // @ts-ignore
    auction?.curator_fee_percentage,
    resaleRoyalty,
    prevOwnerBidShare,
    token?.token_contract !== zoraAddresses["mainnet"]["Media"],
  );
  const { fetchUserInfoByAddresses, getHandle } = useUserDetails();

  useEffect(() => {
    fetchUserInfoByAddresses([curator, seller, winner]);
  }, [curator, seller, winner, fetchUserInfoByAddresses]);

  return {
    auction,
    auctionEndingSoon,
    auctionIsOver,
    // @ts-ignore
    bids,
    countdown,
    auctionSplitPercentageUi,
    curatorHandle: getHandle(curator),
    currency,
    isV3Auction,
    formattedCurrentBid,
    formattedReservePrice,
    sellerHandle: getHandle(seller),
    showAcceptSplitRequestButton,
    showAuctionPending,
    showPlaceBidButton,
    userIsCurator,
    userIsHighestBidder,
    userIsSeller,
    userIsWinner,
    winner,
    winnerHandle: getHandle(winner),
  };
};
