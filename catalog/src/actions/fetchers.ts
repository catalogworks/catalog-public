// Constants
import { BASE, BASE_SEPOLIA } from "@/constants/chains";

// Utils
import { queryIndexer } from "@/utils/queryIndexer";
import { makeGqlRequest } from "@/utils/services";

// Types
import type { QueryFunction } from "@tanstack/react-query";
import {
  type GetTokensForPlaylistQuery,
  type GetUserByHandleQuery,
  GetUserProfileTabCountByIdDocument,
  type GetUserProfileTabCountByIdQuery,
} from "@/types/__generated__/hasura/types";

export const squidwardTokenFetcher = async ({ queryKey }) => {
  const [query, tokenContract, tokenId] = queryKey;
  return tokenId ? await queryIndexer(query, { tokenContract, tokenId }) : null;
};

export const playlistTokensFetcher = ({ queryKey }) => {
  const [query, tokenIds, tokenContract] = queryKey;
  if (!tokenIds) {
    return null;
  }
  const data = queryIndexer(query, { tokenContract, tokenIds });
  return data as GetTokensForPlaylistQuery;
};

/*---------------- CATALOG DB ----------------*/
export const recordsFetcher = (query, limit: number, offset: number, orderBy) =>
  makeGqlRequest(query, { limit, offset, orderBy });

export const userFetcher: QueryFunction<GetUserByHandleQuery> = async ({
  queryKey,
}) => {
  const [query, handle] = queryKey;
  if (!handle) {
    return null;
  }
  const data = await makeGqlRequest(query, { handle });
  return data as GetUserByHandleQuery;
};

export const searchFetcher = async ({ queryKey }) => {
  const [query, search] = queryKey;
  return search.length ? await makeGqlRequest(query, { search }) : null;
};
export const searchFetcher2 = async ({ queryKey }) => {
  const [query, search] = queryKey;
  return await queryIndexer(query, {
    searchText: search,
    chainsToIgnore: [BASE, BASE_SEPOLIA],
  });
};
export const usersFetcher = async ({ queryKey }) => {
  const [query, searchText] = queryKey;
  return searchText
    ? await makeGqlRequest(query, { searchText: `%${searchText}%` })
    : null;
};

export const userProfileTabCountFetcher: QueryFunction<{
  catalogCount: number;
  collectionCount: number;
  splitsCount: number;
  playlistsCount: number;
  offersCount: number;
  bookmarksCount: number;
}> = async ({ queryKey }) => {
  const [, id] = queryKey;

  if (!id) {
    return null;
  }
  const data = (await queryIndexer(GetUserProfileTabCountByIdDocument, {
    id,
  })) as GetUserProfileTabCountByIdQuery;
  const formattedData = {
    catalogCount: data.tracks_aggregate.aggregate.count,
    collectionCount: data.squidward_.token_aggregate.aggregate.count,
    splitsCount:
      data.squidward_.cnft_aggregate.aggregate.count +
      data.squidward_.v2_auction_aggregate.aggregate.count,
    playlistsCount: data.playlists_aggregate.aggregate.count,
    offersCount: data.squidward_.v1_offer_aggregate.aggregate.count,
    bookmarksCount: data.bookmarks_aggregate.aggregate.count,
  };
  return formattedData;
};
