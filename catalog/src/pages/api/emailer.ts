// Utils
import { makeGqlRequestApi } from "@/utils/api/services";
import { formatEther, getAddress } from "viem";
import { getIpfsUri } from "@/utils/ipfs";
import { getToken } from "@wagmi/core";

// Constants
import { MARKETPLACE_URL } from "@/constants/links";
import { ZERO_ADDR } from "@/constants/web3/web3";
import { wagmiConfig } from "../_app";

// Types
import type { NextApiRequest, NextApiResponse } from "next";
import {
  type Tracks,
  type Users,
  GetV3AskByIdDocument,
  GetV2AuctionByIdDocument,
  GetV3AuctionByIdDocument,
  GetMediaByIdDocument,
  GetTrackForEmailDocument,
  GetUserForEmailDocument,
} from "@/types/__generated__/hasura/types";

interface V3AskFilledData {
  finder: string;
  token_contract: string;
  id: string;
  buyer: string;
  block_number: number;
  ask_id: string;
  token_id: number;
  transaction_hash: string;
  timestamp: string;
}

interface V1OfferData {
  created_at_timestamp: string;
  offerer: string;
  id: string;
  status: string;
  amount: number;
  created_at_block_number: number;
  recipient: string;
  currency_address: string;
  canceled_at_tx_hash: string;
  finalized_at_block_number: number;
  finalized_at_timestamp: string;
  created_at_tx_hash: string;
  finalized_at_tx_hash: string;
  media_id: string;
  canceled_at_block_number: number;
  slice: number;
  canceled_at_timestamp: string;
}

interface V3AuctionBidData {
  auction_id: string;
  created_at_timestamp: string;
  bidder: string;
  created_at_tx_hash: string;
  extended: boolean;
  token_id: string;
  token_contract: string;
  created_at_block_number: number;
  token_index: number;
  amount: number;
  id: string;
  first_bid: boolean;
}

interface V2AuctionBidData {
  id: string;
  created_at_timestamp: string;
  status: string;
  extended: boolean;
  bidder: string;
  first_bid: boolean;
  created_at_tx_hash: string;
  created_at_block_number: number;
  auction_id: string;
  token_id: string;
  token_contract: string;
  token_index: number;
  amount: number;
  canceled_at_timestamp: string;
  canceled_at_tx_hash: string;
  canceled_at_block_number: number;
}

const getTrackUrl = (artistHandle, short_url) => {
  return `${MARKETPLACE_URL}${artistHandle}/${short_url}`;
};

const getCurrencySymbol = async (currencyAddress: `0x{string}`) => {
  if (currencyAddress === (ZERO_ADDR as `0x{string}`)) {
    return "ETH";
  }
  try {
    const { symbol } = await getToken(wagmiConfig, {
      address: currencyAddress,
      chainId: 1,
    });
    return symbol;
  } catch (e) {
    console.error(e);
    throw new Error(`cannot find currency symbol: ${e}`);
  }
};

export const getUserDetails = async (id: string): Promise<Users> => {
  try {
    return await makeGqlRequestApi(
      GetUserForEmailDocument,
      { id: id.toLowerCase() },
      { isAdmin: true },
    );
  } catch (e) {
    console.error(e);
    throw new Error(`cannot find user: ${e}`);
  }
};

export const getTrackByTokenId = async (
  tokenId: string,
  tokenContract: string,
) => {
  console.info(`getTrackByTokenId: ${tokenId} ${tokenContract}`);
  tokenContract = getAddress(tokenContract);
  try {
    return await makeGqlRequestApi(
      GetTrackForEmailDocument,
      {
        tokenId,
        tokenContract,
      },
      { isAdmin: true },
    );
  } catch (e) {
    console.error(e);
    throw new Error(`cannot find track: ${e}`);
  }
};

const getTrackInfoByTokenId = async (
  tokenId: string,
  tokenContract: string,
) => {
  const { tracks } = await getTrackByTokenId(tokenId, tokenContract);
  const track: Tracks = tracks[0];
  const {
    title,
    artist: { name: artistName, handle: artistHandle },
    ipfs_hash_lossy_artwork,
    short_url,
  } = track;
  const coverArtUrl = getIpfsUri(ipfs_hash_lossy_artwork);
  const trackUrl = getTrackUrl(artistHandle, short_url);
  return { title, artistName, coverArtUrl, trackUrl };
};

const v3AskFilledPayload = async (v3AskData: V3AskFilledData) => {
  try {
    const { token_contract, token_id, buyer, ask_id } = v3AskData;

    const res = await makeGqlRequestApi(
      GetV3AskByIdDocument,
      {
        inputId: ask_id,
      },
      { isAdmin: true },
    );
    const ask = await res.squidward_.v3_ask[0];
    const seller = await ask.seller;

    const users = {
      buyer: await getUserDetails(buyer),
      seller: await getUserDetails(seller),
    };
    return {
      track: await getTrackInfoByTokenId(token_id.toString(), token_contract),
      buyer: users.buyer,
      seller: users.seller,
      askPrice: formatEther(ask.amount.toString()),
      askCurrency: await getCurrencySymbol(
        ask.currency_address as `0x{string}`,
      ),
      marketEvent: "BUY_NOW",
    };
  } catch (error) {
    throw new Error(`error generating v3 ask filled email payload: ${error}`);
  }
};

const v2AuctionBidPayload = async (v2BidData: V2AuctionBidData) => {
  try {
    const { token_contract, token_id, bidder, auction_id, amount } = v2BidData;

    const response = await makeGqlRequestApi(
      GetV2AuctionByIdDocument,
      {
        inputId: auction_id,
      },
      { isAdmin: true },
    );
    const auction = await response.squidward_.v2_auction[0];
    const seller = await auction.seller;
    const currency = await auction.currency_address;
    const previousBid = await auction.v2_bids[0];
    const prevBidder = (await previousBid.bidder) ? previousBid.bidder : "";

    const users = {
      bidder: await getUserDetails(bidder),
      seller: await getUserDetails(seller),
      previousBidder: await getUserDetails(prevBidder),
    };
    return {
      track: await getTrackInfoByTokenId(token_id.toString(), token_contract),
      bidder: users.bidder,
      seller: users.seller,
      lastBidAmount: formatEther(BigInt(amount)),
      prevHighestBidder: users.previousBidder,
      auctionCurrency: await getCurrencySymbol(currency as `0x{string}`),
      marketEvent: "AUCTION",
    };
  } catch (error) {
    throw new Error(`error generating v2 bid email payload: ${error}`);
  }
};

const v3AuctionBidPayload = async (v3BidData: V3AuctionBidData) => {
  try {
    const { token_contract, token_id, bidder, auction_id, amount } = v3BidData;

    const response = await makeGqlRequestApi(
      GetV3AuctionByIdDocument,
      {
        inputId: auction_id,
      },
      { isAdmin: true },
    );
    const auction = await response.squidward_.v3_auction[0];
    const seller = await auction.seller;
    const currency = await auction.currency_address;
    const previousBid = await auction.v3_auction_bids[0];
    const prevBidder = (await previousBid.bidder) ? previousBid.bidder : "";

    const users = {
      bidder: await getUserDetails(bidder),
      seller: await getUserDetails(seller),
      previousBidder: await getUserDetails(prevBidder),
    };
    return {
      track: await getTrackInfoByTokenId(token_id.toString(), token_contract),
      bidder: users.bidder,
      seller: users.seller,
      lastBidAmount: formatEther(BigInt(amount)),
      prevHighestBidder: users.previousBidder,
      auctionCurrency: await getCurrencySymbol(currency as `0x{string}`),
      marketEvent: "AUCTION",
    };
  } catch (error) {
    throw new Error(`error generating v3 bid email payload: ${error}`);
  }
};

const v1OfferPayload = async (v1OfferData: V1OfferData) => {
  try {
    const { media_id, offerer, amount, recipient, currency_address, slice } =
      v1OfferData;

    const response = await makeGqlRequestApi(
      GetMediaByIdDocument,
      {
        inputId: media_id,
      },
      { isAdmin: true },
    );
    const res = await response;
    const media = await res.squidward_.media[0];
    const seller = await media.prev_owner;
    const buyer = offerer;

    const users = {
      buyer: await getUserDetails(buyer),
      seller: await getUserDetails(seller),
    };

    const inputTokenId = await media.token_id;
    const inputTokenContract = await media.token_contract;

    const returnData = {
      track: await getTrackInfoByTokenId(inputTokenId, inputTokenContract),
      buyer: users.buyer,
      seller: users.seller,
      askPrice: await formatEther(BigInt(amount)),
      askCurrency: await getCurrencySymbol(currency_address as `0x{string}`),
      marketEvent: "BUY_NOW",
    };
    return returnData;
  } catch (error) {
    throw new Error(`error generating v1 offer email payload: ${error}`);
  }
};

const postToEnqueue = async (payload: any) => {
  const url =
    "https://catalog-notifications-production.up.railway.app/createEmailerJob";
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      password: "lfg",
      email: payload,
    }),
  });
  return response;
};

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  const password = req.headers.password;

  if (password !== "based") {
    return res.status(401).send({ message: "go away!" });
  }
  const trigger = req.body.trigger.name;
  const eventData = req.body.event.data.new;
  let body;
  switch (trigger) {
    case "v3_auction_bid": {
      try {
        body = await v3AuctionBidPayload(eventData);
      } catch (error) {
        console.error(error);
        return res.status(500).send({ error });
      }
      break;
    }
    case "v3_ask_filled": {
      try {
        body = await v3AskFilledPayload(eventData);
        if (body) {
          const response = await postToEnqueue(body);
          console.log("response from enqueue: ", response);
        }
      } catch (error) {
        console.error(error);
        return res.status(500).send({ error });
      }
      break;
    }
    case "v2_auction_bid": {
      try {
        body = await v2AuctionBidPayload(eventData);
        if (body) {
          const response = await postToEnqueue(body);
          console.log("response from enqueue: ", response);
        }
      } catch (error) {
        console.error(error);
        return res.status(500).send({ error });
      }
      break;
    }
    case "v1_offer_trigger": {
      try {
        body = await v1OfferPayload(eventData);
        if (body) {
          const response = await postToEnqueue(body);
          console.log("response from enqueue: ", response);
        }
      } catch (error) {
        console.error(error);
        return res.status(500).send({ error });
      }
      break;
    }
    default:
      return res
        .status(400)
        .send({ message: "bad request, check request body" });
  }
  return body
    ? res.status(200).json({ body })
    : res.status(400).send({ message: "bad request" });
};

export default handler;
