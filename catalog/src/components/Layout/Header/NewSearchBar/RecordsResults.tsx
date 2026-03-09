// Components
import React from "react";
import { Box, Divider, Flex } from "theme-ui";
import {
  StyledSearchResultItem,
  StyledCoverArt,
  StyledResultHeader,
  StyledTruncatedText,
} from "./styles";

// Utils
import { trackSearchResultInMixpanel } from "@/utils/search";

// Types
import { SearchRecord } from "@/types/search";

type RecordsResultsProps = {
  records: SearchRecord[];
  currentCategory: string;
  itemIndexWithinCategory: number;
  reset: () => void;
};

const RecordsResults = ({
  records,
  currentCategory,
  itemIndexWithinCategory,
  reset,
}: RecordsResultsProps) => {
  const handleClick = (href: string) => {
    trackSearchResultInMixpanel(href, "Record");
    reset();
  };

  return (
    <Box>
      <StyledResultHeader title="Records" />

      {records.map((record, i) => {
        const {
          artist,
          ipfs_hash_lossy_artwork: artCover,
          title,
          short_url,
        } = record;

        const href = `/${artist.handle}/${short_url}`;
        const highlighted =
          i === itemIndexWithinCategory && currentCategory === "records";

        return (
          <React.Fragment key={i}>
            <StyledSearchResultItem
              onClick={() => handleClick(href)}
              href={href}
              highlighted={highlighted}
            >
              <Flex
                sx={{
                  gap: 4,
                }}
              >
                <StyledCoverArt
                  artCover={artCover}
                  title={title}
                  artistName={artist.name}
                />
                <Flex
                  sx={{
                    flexDirection: "column",
                    justifyContent: "space-around",
                  }}
                >
                  <StyledTruncatedText
                    text={title}
                    color={"primaryText"}
                    styles={{ fontVariationSettings: '"wght" 500' }}
                  />
                  <StyledTruncatedText text={artist.handle} color={"text3"} />
                </Flex>
              </Flex>
            </StyledSearchResultItem>
            {i === 0 && records.length > 1 && (
              <Divider m={0} data-skip-nav="true" />
            )}
          </React.Fragment>
        );
      })}
    </Box>
  );
};

export default RecordsResults;
