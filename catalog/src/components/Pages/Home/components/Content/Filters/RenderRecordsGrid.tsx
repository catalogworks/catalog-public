// Components
import { Grid, Message } from "theme-ui";
import GridItem from "@/components/GridItem";

// Utils
import { getIpfsUri } from "@/utils/ipfs";

// Types
import { GridItemRecord } from "@/types/record";
import { Tracks } from "@/types/__generated__/hasura/types";

type RenderRecordsGridProps = {
  records: GridItemRecord[];
  user: UserDetail;
  fetchTracksError: Error;
  fetchNftsError: Error;
  handleAddTrackToPlaylistClick: (track: Tracks) => void;
};

const RenderRecordsGrid = ({
  records,
  user,
  fetchTracksError,
  fetchNftsError,
  handleAddTrackToPlaylistClick,
}: RenderRecordsGridProps) => {
  const queue = records.map((record) => record.track);
  return (
    <Grid pt={2} columns={[2, 3, 4, 5]} gap={[4, 4, 4, 5]}>
      {fetchTracksError && (
        <Message variant="error">{fetchTracksError.message}</Message>
      )}
      {fetchNftsError && (
        <Message variant="error">{fetchNftsError.message}</Message>
      )}
      {records.map((record) => {
        const { token, track } = record;
        if (track?.nft_id || track?.artist.id === user?.id) {
          return (
            <GridItem
              token={token}
              track={track}
              queue={queue}
              imgSrc={getIpfsUri(track.ipfs_hash_lossy_artwork)}
              imgLink={`/${track.artist.handle}/${track.short_url}`}
              title={track.title}
              titleLink={`/${track.artist.handle}/${track.short_url}`}
              user={track.artist}
              key={track.id}
              onAddToPlaylistClick={handleAddTrackToPlaylistClick}
            />
          );
        }
      })}
    </Grid>
  );
};

export default RenderRecordsGrid;
