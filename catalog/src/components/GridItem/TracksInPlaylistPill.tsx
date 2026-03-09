// Components
import { Flex, Image, Text } from "theme-ui";

// Utils
import { getPlaylistLengthAndDuration } from "@/utils/playlists";

// Types
import { Playlists } from "@/types/__generated__/hasura/types";

interface TracksInPlaylistPillProps {
  playlist: Playlists;
}
const TracksInPlaylistPill = ({ playlist }: TracksInPlaylistPillProps) => {
  const { playlistLength } = getPlaylistLengthAndDuration(playlist.tracks);
  return (
    <Flex
      sx={{
        alignItems: "center",
        backgroundColor: "surface1",
        borderRadius: "round",
        px: 3,
        py: 2,
        gap: 1,
      }}
    >
      <Image
        width={16}
        height={16}
        alt="playlist's tracks count"
        src="/assets/icons/misc/playlists.svg"
        sx={{
          flexShrink: 0,
          pt: "4px",
        }}
      />
      <Text
        sx={{
          color: "#fff",
          fontSize: 0,
        }}
      >
        {playlistLength}
      </Text>
    </Flex>
  );
};

export default TracksInPlaylistPill;
