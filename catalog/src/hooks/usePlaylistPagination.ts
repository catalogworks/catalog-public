// Hooks
import { useInfiniteQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";

// Utils
import { makeGqlRequest } from "@/utils/services";

// Types
import {
  GetPlaylistByIdWithPaginationDocument,
  type GetPlaylistByIdWithPaginationQuery,
  type Playlists,
} from "@/types/__generated__/hasura/types";
import type { RecursivePartial } from "@/types/misc";
import { BASE, BASE_SEPOLIA } from "@/constants/chains";

type PlaylistsTracks = RecursivePartial<GetPlaylistByIdWithPaginationQuery> &
  FnProps;

type FnProps = {
  playlistId: string;
  limit: number;
  offset: number;
};

const getPlaylistTracks = async ({ playlistId, limit, offset }: FnProps) => {
  try {
    const playlists = await makeGqlRequest(
      GetPlaylistByIdWithPaginationDocument,
      {
        playlistId,
        limit,
        offset,
        chainsToIgnore: [BASE, BASE_SEPOLIA]
      },
    );

    return { ...playlists, offset, limit };
  } catch (err) {
    console.error(err);
    throw err;
  }
};

export const usePlaylistPagination = ({ playlistId }) => {
  const [initialFetchComplete, setInitialFetchComplete] = useState(false);

  const LIMIT = 18;

  const { isLoading, data, error, fetchNextPage, hasNextPage } =
    useInfiniteQuery<PlaylistsTracks>({
      queryKey: ["tracksInPlaylists", playlistId],
      queryFn: ({ pageParam = { playlistId, limit: LIMIT, offset: 0 } }) =>
        getPlaylistTracks({ ...pageParam, limit: LIMIT }),
      getNextPageParam: (lastPage) => {
        const totalTracks = lastPage.playlists[0].allTracks.length;
        const currentOffset = lastPage.offset + lastPage.limit;
        return currentOffset < totalTracks
          ? { playlistId, limit: LIMIT, offset: currentOffset }
          : false;
      },
      enabled: !!playlistId,
    });
  const playlist = useMemo(() => {
    const allTracks =
      data?.pages.flatMap((page) => page.playlists[0].tracks) || [];
    return {
      ...data?.pages[0].playlists[0],
      tracks: allTracks,
    } as Playlists;
  }, [data]);

  const hasMore = initialFetchComplete && hasNextPage;

  const playlistTokenIds = useMemo<{ [key: string]: string[] }>(
    () =>
      playlist?.tracks?.reduce((acc, track) => {
        const address = track.track.contract_address;
        const tokenId = track.track.nft_id;
        if (!acc[address]) {
          acc[address] = [];
        }
        acc[address].push(tokenId);
        return acc;
      }, {}) || {},
    [playlist],
  );

  useEffect(() => {
    if (data?.pages[0].playlists) {
      setInitialFetchComplete(true);
    }
  }, [data]);

  return {
    isLoading,
    error,
    playlist,
    playlistTokenIds,
    fetchNextPage,
    hasMore,
  };
};
