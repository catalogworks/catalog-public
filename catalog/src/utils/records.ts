// Constant
import { addresses, zoraAddresses } from "@catalogworks/cdk-viem";
import { CONTRACT_ADDRESSES } from "@/constants/user";
import { ZERO_ADDR } from "@/constants/web3/web3";

// Utils
import { getActiveV1Ask, getCurrentAsk } from "./asks";
import { getCurrentAuction } from "./auctions";
import { formatEther } from "viem";

// Types
import {
  Tracks,
  Squidward_Token,
  Squidward_Token_Transfer_Event,
} from "@/types/__generated__/hasura/types";
import { GridItemRecord } from "@/types/record";
import { RecursivePartial } from "@/types/misc";

export const getCurrentListing = (token: RecursivePartial<Squidward_Token>) => {
  const currentAsk = getCurrentAsk(token);
  const currentAuction = getCurrentAuction(token);
  return currentAuction ?? currentAsk;
};

export const getResaleRoyalty = (
  token: RecursivePartial<Squidward_Token>,
): number => {
  const { media, cnft } = token || {};
  const cnftRoyaltyBPS: bigint = cnft?.royalty_bps ?? 0n;
  const formattedBPS =
    cnftRoyaltyBPS && Number(cnftRoyaltyBPS / 1000000000000000000n);
  return media?.royalty_bps
    ? Number(formatEther(media.royalty_bps))
    : media?.royalty_bps === 0
      ? 0
      : cnft?.royalty_bps
        ? formattedBPS
        : 0;
};

export const getIsCnft = (token: Partial<Squidward_Token>): boolean =>
  token?.token_contract === addresses["mainnet"]["catalog"];

// Gets pre-defined contract info by its address
export const getContractInfo = (ownerId: string) =>
  CONTRACT_ADDRESSES.find((contract) => {
    const { id_mainnet } = contract;
    return id_mainnet === ownerId;
  });

export const separateTracksTokenIdsByAddress = (tracks: Tracks[]) =>
  tracks.reduce((acc, track) => {
    const address = track.contract_address;
    const tokenId = track.nft_id;
    if (!acc[address]) {
      acc[address] = [];
    }
    acc[address].push(tokenId);
    return acc;
  }, {}) || {};

// ****** HOMEPAGE TOKEN QUERY ******
const combineTokenAndTrack = (token: Squidward_Token): GridItemRecord => ({
  track: token.track,
  token,
});

export const createGridItemRecord = (tokens: Squidward_Token[]) => {
  return tokens.reduce((acc, token) => {
    if (token.track) {
      acc.push(combineTokenAndTrack(token));
    }
    return acc;
  }, []);
};

export const createGridItemRecordBuyNow = (
  tokens: Squidward_Token[],
): GridItemRecord[] => {
  const shouldDisplayAuctionEdgeCase = (token) => {
    const v3AskBlockNumber = token.currentV3Ask[0]?.created_at_block_number;
    const v3AuctionBlockNumber =
      token.currentV3Auction[0]?.created_at_block_number;
    return v3AuctionBlockNumber > v3AskBlockNumber;
  };
  return tokens.reduce((acc, token) => {
    const hasCurrentV3Ask = token.currentV3Ask[0]?.amount;
    const hasCurrentV1Ask = !!getActiveV1Ask(
      token.currentV1Ask[0],
      token.v1asks,
    );
    if (shouldDisplayAuctionEdgeCase(token)) {
      return acc;
    } else if (hasCurrentV1Ask || hasCurrentV3Ask) {
      acc.push(combineTokenAndTrack(token));
    }
    return acc;
  }, []);
};

export const combineTokensAndTracksForPlaylist = (
  tokens: Squidward_Token[],
  tracks: Tracks[],
): GridItemRecord[] => {
  return tracks.reduce((acc, track) => {
    if (track.private) {
      return acc;
    }
    const token = tokens.find(
      (t) =>
        t.token_id === track.nft_id &&
        t.token_contract.toLowerCase() === track.contract_address.toLowerCase(),
    );
    if (token) {
      acc.push(combineTokenAndTrack(token));
    }
    return acc;
  }, []);
};

export const hasRecordBeenSold = (
  token: RecursivePartial<Squidward_Token>,
  transfers: RecursivePartial<Squidward_Token_Transfer_Event[]>,
) => {
  // Only transfer is token mint
  if (transfers?.length === 1) {
    return false;
  }
  // Transferred to a new owner
  else if (
    ![token.creator, zoraAddresses["mainnet"]["AuctionHouse"]].includes(
      token.owner,
    )
  ) {
    return true;
  } else {
    // Check if every transfer is the mint TX or creating/canceling a v2 auction
    const hasBeenSold = transfers.every((t) => {
      const mint = t.from === ZERO_ADDR && t.to === token.creator;
      const createdV2Auction =
        t.from === token.creator &&
        t.to === zoraAddresses["mainnet"]["AuctionHouse"];
      const canceledV2Auction =
        t.from === zoraAddresses["mainnet"]["AuctionHouse"] &&
        t.to === token.creator;
      return !mint && !createdV2Auction && !canceledV2Auction;
    });

    return hasBeenSold;
  }
};

export const getSellerFundsRecipient = (
  token: RecursivePartial<Squidward_Token>,
  royaltyPayoutAddress: string,
): string => {
  if (!token) {
    return "";
  }
  const transfers = token.token_transfer_events;
  const hasBeenSold = hasRecordBeenSold(token, transfers);
  const sellerFundsRecipient = hasBeenSold
    ? token.owner
    : !royaltyPayoutAddress
      ? token.creator
      : royaltyPayoutAddress;
  return sellerFundsRecipient;
};

export const getTokenOwner = (token: Partial<Squidward_Token>): string => {
  if (!token) {
    return null;
  }
  const { owner } = token;
  switch (owner) {
    case zoraAddresses["mainnet"]["AuctionHouse"]:
      return token.currentV2Auction[0].seller;
    case zoraAddresses["mainnet"]["ReserveAuctionCoreEth"]:
      return token.currentV3Auction[0].seller;
    default:
      return owner;
  }
};
