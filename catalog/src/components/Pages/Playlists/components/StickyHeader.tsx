// Components
import { Flex, Text } from "theme-ui";
import { StyledStickyHeader, StyledInfoHeader } from "../styles";

// Utils
import { getPlaylistLengthAndDuration } from "@/utils/playlists";

const StickyHeader = ({ playlist }) => {
  const { title, allTracks } = playlist;

  const { playlistLength, durationMin } =
    getPlaylistLengthAndDuration(allTracks);

  return (
    <StyledStickyHeader>
      <Flex
        variant="layouts.sm"
        sx={{
          height: "100%",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Text
          sx={{
            fontVariationSettings: `'wght' 400`,
            maxWidth: "45%",
            whiteSpace: "nowrap",
            textOverflow: "ellipsis",
            overflow: "hidden",
          }}
        >
          {title}
        </Text>
        <StyledInfoHeader
          playlistLength={playlistLength}
          durationMin={durationMin}
          styles={{ mb: 0 }}
        />
      </Flex>
    </StyledStickyHeader>
  );
};
export default StickyHeader;
