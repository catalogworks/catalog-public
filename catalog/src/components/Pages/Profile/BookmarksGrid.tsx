import { Grid } from "theme-ui";
import GridItemSquidward from "@/components/GridItem/GridItem";
import NoRecordsDisplay from "./NoRecordsDisplay";

import { getIpfsUri } from "@/utils/ipfs";
import {
  Bookmarks,
  Playlists,
  Squidward_Token,
  Tracks,
  Users,
} from "@/types/__generated__/hasura/types";
import { GridItemRecord } from "@/types/record";

type BookmarksGridProps = {
  bookmarks: Squidward_Token[];
  transitionStyles?: any;
  onAddToPlaylistClick: (track: Tracks) => void;
};

const BookmarksGrid = ({
  bookmarks,
  transitionStyles,
  onAddToPlaylistClick,
}: BookmarksGridProps) => {
  const queue = bookmarks.map((bookmark) => bookmark.track);

  if (bookmarks.length === 0) {
    return <NoRecordsDisplay />;
  } else {
    return (
      <Grid
        mb={8}
        gap={[4, 4, 4, 5]}
        columns={[2, 2, 3, 3]}
        style={transitionStyles}
      >
        {bookmarks.map((bookmark) => (
          <GridItemSquidward
            track={bookmark.track}
            queue={queue}
            imgSrc={getIpfsUri(bookmark.track.ipfs_hash_lossy_artwork)}
            imgLink={`${bookmark.track.artist.handle}/${bookmark.track.short_url}`}
            title={bookmark.track.title}
            titleLink={`${bookmark.track.artist.handle}/${bookmark.track.short_url}`}
            user={bookmark.track.artist}
            key={bookmark.track.id}
            onAddToPlaylistClick={onAddToPlaylistClick}
          />
        ))}
      </Grid>
    );
  }
};

export default BookmarksGrid;
