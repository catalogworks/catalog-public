// Components
import { Grid } from "theme-ui";
import StyledInputError from "@/components/styled/inputs/InputError";
import Spinner from "@/components/Spinner";
import GridItemSquidward from "@/components/GridItem";

// Utils
import { getIpfsUri } from "@/utils/ipfs";

// Types
import { Playlists, Tracks } from "@/types/__generated__/hasura/types";
import { GridItemRecord } from "@/types/record";

type RecordsGridProps = {
  playlist: Playlists;
  records: GridItemRecord[];
  fetchNftsError: Error;
  handleAddTrackToPlaylistClick: (track: Tracks) => void;
};

const RecordsGrid = ({
  playlist,
  records,
  fetchNftsError,
  handleAddTrackToPlaylistClick,
}: RecordsGridProps) => {
  if (!records.length) {
    return (
      <Grid sx={{ placeItems: "center" }}>
        <Spinner />
      </Grid>
    );
  }
  const queue = records.map((record) => record.track);
  return (
    <Grid mb={7} gap={[4, 4, 4, 5]} columns={[2, 2, 3, 3]}>
      {records.map((record) => {
        const { token, track } = record;
        return (
          <GridItemSquidward
            playlist={playlist}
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
      })}
      {fetchNftsError && (
        <StyledInputError
          text="We're having trouble loading NFT data"
          large={true}
        />
      )}
    </Grid>
  );
};
export default RecordsGrid;
