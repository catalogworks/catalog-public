// Hooks
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";

// Actions
import { searchFetcher2 } from "@/actions/fetchers";

// GQL
import { GET_SEARCH_RESULTS } from "@/gql/queries";

// Types
import { OrderedResultsType, SearchResult, SearchUser } from "@/types/search";

const BURN_ADDRESSES = [
  "0x000000000000000000000000000000000000dead",
  "0x0000000000000000000000000000000000000000",
];
const getCollectorsFirst = (users: SearchUser[]) => {
  const collectors = [];
  const nonCollectors = [];
  users.forEach((user) => {
    if (user.owned_tokens_count > 0) {
      collectors.push(user);
    } else {
      nonCollectors.push(user);
    }
  });

  return [...collectors, ...nonCollectors];
};

const orderResults = (data: SearchResult) => {
  const search_artists = data.search_artists.slice(0, 2);
  const search_playlists = data.search_playlists.slice(0, 2);
  const search_users = getCollectorsFirst(data.search_users).slice(0, 2);

  const filteredTracks = data.search_tracks2.filter(
    (track) => !BURN_ADDRESSES.includes(track?.token[0]?.owner?.toLowerCase()),
  );
  const search_tracks2 = filteredTracks.slice(0, 2);

  return {
    records: search_tracks2,
    artists: search_artists,
    playlists: search_playlists,
    users: search_users,
  };
};

export const useSearch = (searchValue: string) => {
  const [orderedResults, setOrderedResults] =
    useState<OrderedResultsType | null>(null);

  const {
    data: searchResults,
    isLoading,
    error,
  } = useQuery([GET_SEARCH_RESULTS, searchValue], searchFetcher2, {
    enabled: searchValue.length > 0,
  });

  useEffect(() => {
    if (searchResults) {
      setOrderedResults(orderResults(searchResults));
    }
  }, [searchResults]);

  return { isLoading, error, orderedResults, setOrderedResults };
};
