// Components
import React, { useContext } from "react";
import Link from "next/link";
import { Flex } from "theme-ui";
import ViewMoreBookmarksButton from "@/components/buttons/bookmarks/ViewMoreBookmarksButton";
import { TrackInfoSection } from "../TrackInfo/styles";
import PlaylistIcon from "./PlaylistIcon";

// Hooks
import { useInfiniteQuery } from "@tanstack/react-query";

// Store
import { UserContext } from "@/store/UserContext";

// Types
import {
  GetPlaylistsForTrackDetailDocument,
  GetPlaylistsForTrackDetailQuery,
} from "@/types/__generated__/hasura/types";
import { RecursivePartial } from "@/types/misc";

// Utils
import { makeGqlRequest } from "@/utils/services";

type PlaylistsTracks = RecursivePartial<GetPlaylistsForTrackDetailQuery> &
  FnProps;

type FnProps = {
  trackId: string;
  limit: number;
  offset: number;
};

const getPlaylistsForTrack = async ({ trackId, limit, offset }: FnProps) => {
  try {
    const playlists = await makeGqlRequest(GetPlaylistsForTrackDetailDocument, {
      trackId,
      limit,
      offset,
    });
    return { ...playlists, offset, limit };
  } catch (err) {
    console.error(err);
    throw err;
  }
};

const Playlists = ({ trackId }) => {
  const [userState] = useContext(UserContext);
  const { isMobile } = userState;
  const { isLoading, data, error, fetchNextPage, hasNextPage } =
    useInfiniteQuery<PlaylistsTracks>({
      queryKey: ["trackDetailPlaylists", trackId],
      queryFn: ({ pageParam = { trackId, limit: 22, offset: 0 } }) =>
        getPlaylistsForTrack({
          trackId: pageParam.trackId,
          limit: pageParam.limit,
          offset: pageParam.offset,
        }),
      getNextPageParam: (lastPage) => {
        if (lastPage.playlists.length < lastPage.limit) {
          return undefined;
        }
        return {
          trackId,
          limit: lastPage.limit,
          offset: lastPage.offset + lastPage.limit,
        };
      },
    });

  if (error && error instanceof Error) {
    console.error(error);
  } else if (!isLoading && data?.pages[0].playlists?.length) {
    const pages = data.pages;
    return (
      <TrackInfoSection headerText={"Playlists"}>
        <Flex
          sx={{
            gap: isMobile ? 2 : 4,
            flexWrap: "wrap",
          }}
        >
          {pages.map((page, p) => (
            <React.Fragment key={`${page.playlists[p].id}-${p}`}>
              {page.playlists.map((playlist, idx) => {
                const {
                  creator,
                  id,
                  ipfs_hash_cover_img,
                  title,
                  type,
                  tracks_aggregate,
                } = playlist;
                return (
                  <Link
                    href={`/playlists/${id}`}
                    key={`${playlist.id}-${p}-${idx}`}
                  >
                    <PlaylistIcon
                      src={ipfs_hash_cover_img}
                      playlistId={`${id}`}
                      playlistTitle={title}
                      playlistType={type}
                      trackCount={tracks_aggregate.aggregate.count}
                      userName={creator.name}
                      size={44}
                      useTooltip={!isMobile}
                    />
                  </Link>
                );
              })}
            </React.Fragment>
          ))}
        </Flex>
        {hasNextPage && (
          <ViewMoreBookmarksButton
            getMoreBookmarks={() => {
              fetchNextPage();
            }}
          />
        )}
      </TrackInfoSection>
    );
  }
  return <></>;
};

export default Playlists;
