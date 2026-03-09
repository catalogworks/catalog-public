// Hooks
import { useState } from "react";

// Components
import { Box, Divider } from "theme-ui";
import RecordsGrid from "./RecordsGrid";
import PrivatePill from "./PrivatePill";
import PlaylistHeader from "./PlaylistHeader";
import { FullWidthSpinner } from "@/components/Pages/Home/styles";
import InfiniteScroll from "react-infinite-scroll-component";

// Utils
import { getIpfsUri } from "@/utils/ipfs";
import { getPlaylistLengthAndDuration } from "@/utils/playlists";

// Types
import {
  Playlists,
  Playlists_Tracks,
  Tracks,
} from "@/types/__generated__/hasura/types";
import { GridItemRecord } from "@/types/record";

type ExtendedPlaylists = Playlists & {
  allTracks?: Array<Playlists_Tracks>;
};

type ContentProps = {
  playlist: ExtendedPlaylists;
  records: GridItemRecord[];
  fetchNftsError: Error;
  handleAddTrackToPlaylistClick: (track: Tracks) => void;
  showPrivatePill: boolean;
  isMobile: boolean;
  headerRef: React.RefObject<HTMLDivElement>;
  hasMore: boolean;
  fetchNextPage: () => Promise<any>;
};

const Content = ({
  playlist,
  records,
  fetchNftsError,
  handleAddTrackToPlaylistClick,
  showPrivatePill,
  isMobile,
  headerRef,
  hasMore,
  fetchNextPage,
}: ContentProps) => {
  const [loadingMore, setLoadingMore] = useState(false);
  const { creator, title, type, ipfs_hash_cover_img, allTracks } = playlist;

  const coverImgSrc = getIpfsUri(ipfs_hash_cover_img);

  const { playlistLength, durationMin } =
    getPlaylistLengthAndDuration(allTracks);

  const next = () => {
    setLoadingMore(true);
    fetchNextPage().then(() => {
      setLoadingMore(false);
    });
  };
  return (
    <Box variant="layouts.sm" sx={{ pb: 6, pt: 5 }}>
      {showPrivatePill && <PrivatePill />}
      <PlaylistHeader
        coverImgSrc={coverImgSrc}
        playlist={playlist}
        title={title}
        type={type}
        creator={creator}
        playlistLength={playlistLength}
        durationMin={durationMin}
        isMobile={isMobile}
      />

      <Divider
        ref={headerRef}
        sx={{ maxWidth: "100%", color: "border2", my: [5, 6] }}
      />

      <InfiniteScroll
        dataLength={records.length}
        next={next}
        hasMore={hasMore}
        loader={loadingMore ? FullWidthSpinner : null}
      >
        <RecordsGrid
          playlist={playlist}
          records={records}
          fetchNftsError={fetchNftsError}
          handleAddTrackToPlaylistClick={handleAddTrackToPlaylistClick}
        />
      </InfiniteScroll>
    </Box>
  );
};

export default Content;
