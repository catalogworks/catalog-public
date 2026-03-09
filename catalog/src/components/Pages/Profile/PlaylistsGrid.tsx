import { Grid } from "theme-ui";
import GridItemSquidward from "@/components/GridItem/GridItem";
import NoRecordsDisplay from "./NoRecordsDisplay";

// Utils
import { getIpfsUri } from "@/utils/ipfs";
import { getQueueForPlaylist } from "@/utils/playlists";
import { Playlists, Users } from "@/types/__generated__/hasura/types";

type PlaylistsGridProps = {
  profile: Users;
  transitionStyles?: any;
};

const PlaylistsGrid = ({ profile, transitionStyles }: PlaylistsGridProps) => {
  if (profile && profile.playlists.length !== 0) {
    return (
      <Grid
        mb={8}
        gap={[4, 4, 4, 5]}
        columns={[2, 2, 3, 3]}
        style={transitionStyles}
      >
        {profile.playlists.map((playlist) => (
          <GridItemSquidward
            playlist={playlist as Playlists}
            queue={getQueueForPlaylist(playlist)}
            imgSrc={getIpfsUri(playlist.ipfs_hash_cover_img)}
            imgLink={`/playlists/${playlist.id}`}
            title={playlist.title}
            titleLink={`/playlists/${playlist.id}`}
            user={profile}
            key={playlist.id}
          />
        ))}
      </Grid>
    );
  } else {
    return <NoRecordsDisplay />;
  }
};

export default PlaylistsGrid;
