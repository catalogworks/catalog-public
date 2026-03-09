// Components
import React from "react";
import NextImage from "next/legacy/image";
import { Box, Flex } from "theme-ui";
import {
  StyledLengthAndDuration,
  StyledTitle,
  StyledTypeAndCreator,
} from "../../styles";
import ViewMoreTextArea from "@/components/Layout/ViewMoreTextArea";

// Types
import { Playlists, Users } from "@/types/__generated__/hasura/types";

interface PlaylistHeaderProps {
  coverImgSrc: string;
  playlist: Playlists;
  title: string;
  type: string;
  creator: Users;
  playlistLength: number;
  durationMin: number;
  isMobile: boolean;
}

const PlaylistHeader = ({
  coverImgSrc,
  playlist,
  title,
  type,
  creator,
  playlistLength,
  durationMin,
  isMobile,
}: PlaylistHeaderProps) => {
  return (
    <React.Fragment>
      <Flex
        sx={{
          flexDirection: "row",
          alignItems: "center",
          my: [4, 6],
        }}
      >
        <Box sx={{ mt: 2, minWidth: isMobile && 100 }}>
          <NextImage
            src={coverImgSrc}
            alt={`Cover art for ${playlist.title}, a ${playlist.type} by ${playlist.creator.name}`}
            placeholder="blur"
            blurDataURL={coverImgSrc}
            objectFit="cover"
            draggable="false"
            width={160}
            height={160}
            sx={{
              userSelect: "none",
              flexShrink: 0,
            }}
          />
        </Box>
        <Flex
          sx={{
            flexDirection: "column",
            ml: [4, 6],
          }}
        >
          <StyledTitle title={title} />
          <StyledTypeAndCreator type={type} creator={creator} />
          <StyledLengthAndDuration
            playlistLength={playlistLength}
            durationMin={durationMin}
          />
        </Flex>
      </Flex>
      <ViewMoreTextArea
        text={playlist.description}
        styles={{ whiteSpace: "pre-wrap" }}
      />
    </React.Fragment>
  );
};

export default PlaylistHeader;
