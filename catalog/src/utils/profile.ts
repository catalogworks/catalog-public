// Utils
import { queryIndexer } from "@/utils/queryIndexer";
import { getRelatedSplits } from "@/actions/splits";
import { type Chain, getAddress, type PublicClient } from "viem";
import { uniq } from "lodash";

// Constants
import { BASE, BASE_SEPOLIA } from "@/constants/chains";

// Types
import {
  GetCatalogByUserIdDocument,
  type GetCatalogByUserIdQuery,
  GetCollectionByUserIdDocument,
  type GetCollectionByUserIdQuery,
  type GetTokensByRoyaltyPayoutAddressesQuery,
  GetTokensByRoyaltyPayoutAddressesDocument,
  GetTokensWithOffersFromUserDocument,
  type GetTokensWithOffersFromUserQuery,
  GetTokensWithV2AuctionSplitByUserDocument,
  type GetTokensWithV2AuctionSplitByUserQuery,
  type Squidward_Token,
  type GetBookmarksByUserIdQuery,
  GetBookmarksByUserIdDocument,
} from "@/types/__generated__/hasura/types";
import type { QueryFunction } from "@tanstack/react-query";
import type { RecursivePartial } from "@/types/misc";
import type { GridItemRecord } from "@/types/record";

export const getUserCatalogFetcher: QueryFunction<
  RecursivePartial<Squidward_Token>[]
> = async ({ queryKey }) => {
  const [query, userId] = queryKey;
  if (!userId) {
    return null;
  }

  const {
    squidward_: { token },
  } = await queryIndexer(query, { userId });

  return token.filter((t) => !!t.track);
};

export const getUserCollectionFetcher: QueryFunction<
  RecursivePartial<Squidward_Token>[]
> = async ({ queryKey }) => {
  const [query, userId] = queryKey;
  const {
    squidward_: { token },
  }: GetCollectionByUserIdQuery = await queryIndexer(query, { userId });
  return sortByDateCollected(token, userId as string);
};

export const getAllSplitsFetcher =
  (
    chain: Chain,
    publicClient: PublicClient,
  ): QueryFunction<RecursivePartial<Squidward_Token>[]> =>
  async ({ queryKey }) => {
    const [, userId] = queryKey;
    // exclude records with 0xSplits where the user is the artist
    const royaltySplits = (
      await getRoyaltySplits(chain, publicClient, userId as string)
    ).filter((token) => token.creator.toLowerCase() !== userId);
    const auctionSplits = await getAuctionSplits(userId as string);
    return [...royaltySplits, ...auctionSplits];
  };

export const getUserOffersFetcher: QueryFunction<
  RecursivePartial<Squidward_Token>[]
> = async ({ queryKey }) => {
  const [query, userId] = queryKey;
  const {
    squidward_: { token },
  }: GetTokensWithOffersFromUserQuery = await queryIndexer(query, { userId });
  // sorts tokens by the most recent offer created by the user
  return sortTokensByMostRecentUserOffer(token, userId as string);
};

export const getUserBookmarksFetcher: QueryFunction<
  RecursivePartial<GridItemRecord>[]
> = async ({ queryKey }) => {
  const [, userId] = queryKey;
  const { bookmarks }: GetBookmarksByUserIdQuery = await queryIndexer(
    GetBookmarksByUserIdDocument,
    {
      userId,
      chainsToIgnore: [BASE, BASE_SEPOLIA],
    },
  );
  return bookmarks;
};

export const getUserCatalog = async (
  userId: string,
): Promise<RecursivePartial<Squidward_Token>[]> => {
  const {
    squidward_: { token },
  }: GetCatalogByUserIdQuery = await queryIndexer(GetCatalogByUserIdDocument, {
    userId,
  });
  // if a track was burned to 0x...dead, we can hide it by deleting the track from our database
  return token.filter((t) => !!t.track);
};

const getAuctionSplits = async (
  userId: string,
): Promise<RecursivePartial<Squidward_Token>[]> => {
  const {
    squidward_: { token },
  }: GetTokensWithV2AuctionSplitByUserQuery = await queryIndexer(
    GetTokensWithV2AuctionSplitByUserDocument,
    { userId },
  );
  return token;
};

const getRoyaltySplits = async (
  chain: Chain,
  publicClient: PublicClient,
  userId: string,
): Promise<RecursivePartial<Squidward_Token>[]> => {
  const checkSummedUserId = getAddress(userId);
  const relatedSplits = await getRelatedSplits(
    chain,
    publicClient,
    checkSummedUserId,
  );

  const relatedCuratedSplitIds = relatedSplits.controlling.map(
    (split) => split.address,
  );
  const releatedReceivingSplitIds = relatedSplits.receivingFrom.map(
    (split) => split.address,
  );
  const addresses = uniq([
    ...relatedCuratedSplitIds,
    ...releatedReceivingSplitIds,
  ]);

  const {
    squidward_: { token },
  }: GetTokensByRoyaltyPayoutAddressesQuery = await queryIndexer(
    GetTokensByRoyaltyPayoutAddressesDocument,
    { addresses },
  );

  return token;
};

// returns the block number of the first time a record enters an owners wallet
const getCollectedAtBlockNumber = (
  token: RecursivePartial<Squidward_Token>,
  owner: string,
): number => {
  const foundRecord = token.token_transfer_events.find(
    (transferEvent) => transferEvent.to.toLowerCase() === owner,
  );
  return foundRecord ? Number(foundRecord.block_number) : null;
};

const sortByDateCollected = (
  tokens: RecursivePartial<Squidward_Token>[],
  owner: string,
) => {
  return tokens.sort(
    (t1, t2) =>
      getCollectedAtBlockNumber(t2, owner) -
      getCollectedAtBlockNumber(t1, owner),
  );
};

export const getUserCollection = async (
  userId: string,
): Promise<RecursivePartial<Squidward_Token>[]> => {
  const {
    squidward_: { token },
  }: GetCollectionByUserIdQuery = await queryIndexer(
    GetCollectionByUserIdDocument,
    { userId },
  );
  return sortByDateCollected(token, userId);
};

const sortTokensByMostRecentUserOffer = (
  tokens: RecursivePartial<Squidward_Token>[],
  userId: string,
) =>
  tokens.sort((t1, t2) => {
    const t1Offer = t1.v1offers.find(
      (offer) => offer.offerer.toLowerCase() === userId,
    );
    const t2Offer = t2.v1offers.find(
      (offer) => offer.offerer.toLowerCase() === userId,
    );
    return t2Offer.created_at_block_number - t1Offer.created_at_block_number;
  });

export const getUserOffers = async (
  userId: string,
): Promise<RecursivePartial<Squidward_Token>[]> => {
  const {
    squidward_: { token },
  }: GetTokensWithOffersFromUserQuery = await queryIndexer(
    GetTokensWithOffersFromUserDocument,
    { userId },
  );
  // sorts tokens by the most recent offer created by the user
  return sortTokensByMostRecentUserOffer(token, userId);
};
