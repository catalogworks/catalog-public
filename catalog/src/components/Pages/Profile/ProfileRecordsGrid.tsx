// Components
import { Box, Grid, Text } from "theme-ui";
import GridItemSquidward from "@/components/GridItem";
import Spinner from "@/components/Spinner";
import NoRecordsDisplay from "./NoRecordsDisplay";

// Utils
import { getIpfsUri } from "@/utils/ipfs";

// Types
import { Squidward_Token, Tracks } from "@/types/__generated__/hasura/types";
import { RecursivePartial } from "@/types/misc";

type ProfileRecordsGridProps = {
  records: RecursivePartial<Squidward_Token>[];
  recordsLoading: boolean;
  error?: Error;
  onAddToPlaylistClick: (track: Tracks) => void;
};

const ProfileRecordsGrid = ({
  records,
  recordsLoading,
  error,
  onAddToPlaylistClick,
}: ProfileRecordsGridProps) => {
  const queue = records.map((record) => record.track);

  if (recordsLoading) {
    return (
      <Box sx={{ mt: 7, textAlign: "center" }}>
        <Spinner />
      </Box>
    );
  } else if (error) {
    return (
      <Grid
        gap={["6%", "3%"]}
        sx={{
          margin: "auto",
          mb: 8,
          placeItems: "center",
          position: "absolute",
        }}
      >
        <Text as="div" color="red">
          Error loading records
        </Text>
      </Grid>
    );
  } else if (records && records.length) {
    return (
      <Grid columns={[2, 2, 3, 3]} gap={[4, 4, 4, 5]} sx={{ mb: 8 }}>
        {records.map((record) => (
          <GridItemSquidward
            track={record.track}
            token={record}
            queue={queue}
            imgSrc={getIpfsUri(record.track.ipfs_hash_lossy_artwork)}
            imgLink={`/${record.track.artist.handle}/${record.track.short_url}`}
            title={record.track.title}
            titleLink={`/${record.track.artist.handle}/${record.track.short_url}`}
            user={record.track.artist}
            key={record.track.id}
            onAddToPlaylistClick={onAddToPlaylistClick}
          />
        ))}
      </Grid>
    );
  } else {
    return <NoRecordsDisplay />;
  }
};
export default ProfileRecordsGrid;
