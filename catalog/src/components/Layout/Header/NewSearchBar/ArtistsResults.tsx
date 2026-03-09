import React from "react";

// Components
import { Box, Divider, Flex, Text } from "theme-ui";
import {
  StyledResultHeader,
  StyledSearchResultItem,
  StyledTruncatedText,
} from "./styles";
import Avatar from "@/components/Avatar";

// Utils
import { trackSearchResultInMixpanel } from "@/utils/search";

// Types
import { SearchArtist } from "@/types/search";

type ArtistsResultsProps = {
  artists: SearchArtist[];
  currentCategory: string;
  itemIndexWithinCategory: number;
  reset: () => void;
};

const ArtistsResults = ({
  artists,
  currentCategory,
  itemIndexWithinCategory,
  reset,
}: ArtistsResultsProps) => {
  const handleClick = (href: string) => {
    trackSearchResultInMixpanel(href, "Artist");
    reset();
  };

  if (!artists.length) return null;
  return (
    <Box>
      <StyledResultHeader title="Artists" />

      {artists.map((artist, i) => {
        const { handle, name, picture_uri, catalog_aggregate } = artist;

        const recordsMinted = catalog_aggregate.aggregate.count;

        const href = `/${handle}`;
        const highlighted =
          i === itemIndexWithinCategory && currentCategory === "artists";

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
                  <Avatar size={44} src={picture_uri} />
                  <Flex
                    sx={{
                      flexDirection: "column",
                      justifyContent: "space-around",
                      ml: 4,
                    }}
                  >
                    <StyledTruncatedText
                      text={name}
                      color={"primaryText"}
                      styles={{ fontVariationSettings: '"wght" 500' }}
                    />
                    <StyledTruncatedText text={`@${handle}`} color={"text3"} />
                  </Flex>
                </Flex>
                {recordsMinted > 0 && (
                  <Text
                    sx={{
                      fontSize: 1,
                      color: "text3",
                      letterSpacing: "0.7px",
                    }}
                  >
                    {recordsMinted} {recordsMinted === 1 ? "RECORD" : "RECORDS"}
                  </Text>
                )}
              </Flex>
            </StyledSearchResultItem>
            {i === 0 && artists.length > 1 && (
              <Divider m={0} data-skip-nav="true" />
            )}
          </React.Fragment>
        );
      })}
    </Box>
  );
};

export default ArtistsResults;
