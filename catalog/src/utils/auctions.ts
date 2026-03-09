// Utils
import { formatAmount } from "@/utils/bigNum";
import { formatEther } from "viem";

// Constants
import {
  AMOUNT_IS_ZERO_ERR,
  AMOUNT_TOO_LOW_ERR,
  BALANCE_TOO_LOW_ERR,
} from "@/constants/errors";
const FIFTEEN_MINS = 900000;

// Types
import { RecursivePartial } from "@/types/misc";
import {
  Squidward_Token,
  Squidward_V2_Auction,
  Squidward_V3_Auction,
} from "@/types/__generated__/hasura/types";

// *** equation: T = x * (1 - Y)
// x = onchain split
// T = UI split
// Y = creatorShare
export const getAuctionSplitPercentageUi = (
  auctionSplitPercentage: number,
  creatorShare: number,
  prevOwnerBidShare: bigint,
  bypassAdjustment: boolean,
): string => {
  if (bypassAdjustment) {
    return `${Math.round(auctionSplitPercentage)}%`;
  }
  const adjustment = prevOwnerBidShare
    ? creatorShare + 100 - Number(formatEther(prevOwnerBidShare))
    : creatorShare;
  const auctionSplitPercentageUi =
    auctionSplitPercentage * (1 - adjustment * 0.01);
  return Math.round(auctionSplitPercentageUi) + "%";
};

export const getHasV3Auction = (
  token: RecursivePartial<Squidward_Token>,
): boolean => {
  const v2Auction = token?.currentV2Auction[0];
  const v3Auction = token?.currentV3Auction[0];
  const noAuction = !v2Auction?.status && !v3Auction?.status;
  return noAuction ? false : !v2Auction?.status; // returns false if no auction exists
};

export const getCurrentAuction = (token: RecursivePartial<Squidward_Token>) => {
  const v2Auction = token?.currentV2Auction[0]?.status
    ? token?.currentV2Auction[0]
    : null;
  const v3Auction = token?.currentV3Auction[0]?.status
    ? token?.currentV3Auction[0]
    : null;
  return v2Auction ?? v3Auction;
};

export const getAuctionTimeLeft = (expectedEndTimestamp: string) => {
  if (!expectedEndTimestamp) {
    return null;
  }
  const auctionEndDateTime = new Date(expectedEndTimestamp);
  const now = new Date().getTime();
  return auctionEndDateTime.valueOf() - now;
};

export const checkAuctionOver = (expectedEndTimestamp: string) =>
  expectedEndTimestamp
    ? Date.now() >= new Date(expectedEndTimestamp).valueOf()
    : false;

export const checkAuctionEndingSoon = (expectedEndTimestamp: string): boolean =>
  expectedEndTimestamp &&
  new Date(expectedEndTimestamp).valueOf() - Date.now() <= FIFTEEN_MINS;

// If the `auction` object doesn't have an approved field, we know it's V3
// Note: this only works if the token query includes the `approved` property on V2 auction object
const checkIsV3Auction = (
  auction: RecursivePartial<Squidward_V2_Auction | Squidward_V3_Auction>,
): boolean => !("approved" in auction);

export const getMinBidAmount = (
  auction: RecursivePartial<Squidward_V2_Auction | Squidward_V3_Auction>,
  currencyDecimals: number,
): number => {
  const multipler = checkIsV3Auction(auction) ? 110n : 105n;
  const { current_bid_amount, reserve_price } = auction;
  const currentBidAmount = BigInt(current_bid_amount ?? 0);
  const reservePrice = BigInt(reserve_price);
  const amount = currentBidAmount
    ? (currentBidAmount / 100n + (currentBidAmount % 100n)) * multipler
    : reservePrice;
  return formatAmount(amount, currencyDecimals);
};

export const isAuctionBidInvalid = (
  balance: number,
  amount: number,
  minAmount: number,
) => {
  let err;

  if (!amount) err = { AMOUNT_IS_ZERO_ERR };
  if (amount < minAmount) err = { AMOUNT_TOO_LOW_ERR };
  if (amount > balance) err = { ...err, BALANCE_TOO_LOW_ERR };

  return err || false;
};
