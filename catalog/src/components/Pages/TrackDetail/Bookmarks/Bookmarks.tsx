// Components
import React, { useContext } from "react";
import Link from "next/link";
import { Flex } from "theme-ui";
import Avatar from "@/components/Avatar";
import ViewMoreBookmarksButton from "@/components/buttons/bookmarks/ViewMoreBookmarksButton";
import { TrackInfoSection } from "../TrackInfo/styles";

// Hooks
import { useInfiniteQuery } from "@tanstack/react-query";

// Store
import { UserContext } from "@/store/UserContext";

// Utils
import { makeGqlRequest } from "@/utils/services";

// Types
import {
  GetBookmarksForTrackDetailDocument,
  GetBookmarksForTrackDetailQuery,
} from "@/types/__generated__/hasura/types";
import { RecursivePartial } from "@/types/misc";

type BookmarkTracks = RecursivePartial<GetBookmarksForTrackDetailQuery> &
  FnProps;

type FnProps = {
  trackId: string;
  limit: number;
  offset: number;
};

const getBookmarksForTrack = async ({ trackId, limit, offset }: FnProps) => {
  try {
    const bookmarks = await makeGqlRequest(GetBookmarksForTrackDetailDocument, {
      trackId,
      limit,
      offset,
    });
    return { ...bookmarks, offset, limit };
  } catch (err) {
    console.error(err);
    throw err;
  }
};

const Bookmarks = ({ trackId }) => {
  const [userState] = useContext(UserContext);
  const { isMobile } = userState;
  const { isLoading, data, error, fetchNextPage, hasNextPage } =
    useInfiniteQuery<BookmarkTracks>({
      queryKey: ["trackDetailBookmarks", trackId],
      queryFn: ({ pageParam = { trackId, limit: 22, offset: 0 } }) =>
        getBookmarksForTrack({
          trackId: pageParam.trackId,
          limit: pageParam.limit,
          offset: pageParam.offset,
        }),
      getNextPageParam: (lastPage) => {
        if (lastPage.bookmarks.length < lastPage.limit) {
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
  } else if (!isLoading && data?.pages[0].bookmarks?.length) {
    const pages = data.pages;
    return (
      <TrackInfoSection headerText={"Bookmarks"}>
        <Flex
          sx={{
            gap: isMobile ? 2 : 4,
            flexWrap: "wrap",
          }}
        >
          {pages.map((page, p) => (
            <React.Fragment key={`${page.bookmarks[p].track_id}-key`}>
              {page.bookmarks.map((bookmark, idx) => {
                const user = bookmark.user;
                return (
                  <Link
                    href={`/${user.handle}?tab=bookmarks`}
                    key={`${user.id}-${p}-${idx}`}
                  >
                    <Avatar
                      src={user?.picture_uri}
                      userId={`${user?.id}`}
                      userHandle={user?.handle}
                      userName={user?.name}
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

export default Bookmarks;
