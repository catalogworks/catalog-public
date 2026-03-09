import React from "react";

// Components
import {
  StyledCoverArt,
  StyledResultHeader,
  StyledSearchResultItem,
  StyledTruncatedText,
} from "./styles";
import { Box, Divider, Flex, Text } from "theme-ui";

// Utils
import { trackSearchResultInMixpanel } from "@/utils/search";

// Types
import { SearchPlaylist } from "@/types/search";

interface PlaylistsResultsProps {
  playlists: SearchPlaylist[];
  currentCategory: string;
  itemIndexWithinCategory: number;
  reset: () => void;
}
const PlaylistsResults = ({
  playlists,
  currentCategory,
  itemIndexWithinCategory,
  reset,
}: PlaylistsResultsProps) => {
  const handleClick = (href: string) => {
    trackSearchResultInMixpanel(href, "Playlist");
    reset();
  };

  if (!playlists.length) return null;
  return (
    <Box>
      <StyledResultHeader title="Playlists" />

      {playlists.map((playlist, i) => {
        const {
          id,
          title,
          creator,
          ipfs_hash_cover_img: playlistCover,
          tracks_aggregate,
        } = playlist;
        const tracksInThePlaylist = tracks_aggregate.aggregate.count;
        const highlighted =
          i === itemIndexWithinCategory && currentCategory === "playlists";
        const href = `/playlists/${id}`;

        return (
          <React.Fragment key={i}>
            <StyledSearchResultItem
              onClick={() => handleClick(href)}
              href={href}
              highlighted={highlighted}
            >
              <Flex
                sx={{
                  width: "100%",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Flex>
                  <StyledCoverArt
                    artCover={playlistCover}
                    title={title}
                    artistName={creator.handle}
                  />

                  <Flex
                    sx={{
                      flexDirection: "column",
                      ml: 4,
                      justifyContent: "space-around",
                    }}
                  >
                    <StyledTruncatedText
                      text={title}
                      color={"primaryText"}
                      styles={{ fontVariationSettings: '"wght" 500' }}
                    />
                    <StyledTruncatedText
                      text={creator.handle}
                      color={"text3"}
                    />
                  </Flex>
                </Flex>
                <Text
                  sx={{
                    fontSize: 1,
                    color: "text3",
                    letterSpacing: "0.7px",
                  }}
                >
                  {tracksInThePlaylist}
                  {tracksInThePlaylist === 1 ? " TRACK" : " TRACKS"}
                </Text>
              </Flex>
            </StyledSearchResultItem>
            {i === 0 && playlists.length > 1 && (
              <Divider m={0} data-skip-nav="true" />
            )}
          </React.Fragment>
        );
      })}
    </Box>
  );
};

export default PlaylistsResults;
