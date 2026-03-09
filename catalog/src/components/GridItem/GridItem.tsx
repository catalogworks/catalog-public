// Components
import { Box, Flex, Link } from "theme-ui";
import { StyledAspectRatio } from "./styles";
import GridItemInfoSquidward from "./GridItemInfo";
import AddToPlaylistButton from "./AddToPlaylistButton";
import PlayPauseButton from "@/components/PlayPauseButton";
import NextLink from "next/link";
import NextImage from "next/legacy/image";
import AddToBookmarksButton from "@/components/buttons/bookmarks/AddToBookmarksButton";
import TracksInPlaylistPill from "./TracksInPlaylistPill";

// Utils
import { getCurrentListing } from "@/utils/records";

// Hooks
import { useMemo, useState } from "react";
import useMusicPlayer from "@/hooks/useMusicPlayer";
import { useRouter } from "next/router";

// Types
import {
  Playlists,
  Squidward_Token,
  Tracks,
  Users,
} from "@/types/__generated__/hasura/types";
import { RecursivePartial } from "@/types/misc";

type GridItemProps = {
  playlist?: Playlists;
  token?: RecursivePartial<Squidward_Token>;
  track?: RecursivePartial<Tracks>;
  queue: RecursivePartial<Tracks>[];
  imgSrc: string;
  imgLink: string;
  title: string;
  titleLink: string;
  user: RecursivePartial<Users>;
  onAddToPlaylistClick?: (track: Tracks) => void;
};

const GridItem = ({
  playlist = null,
  token = null,
  track = null,
  queue,
  imgSrc,
  imgLink,
  title,
  titleLink,
  user,
  onAddToPlaylistClick,
}: GridItemProps) => {
  const [hovering, setHovering] = useState<boolean>(false);
  const route = useRouter();
  const showTracksInPlaylistPill =
    playlist && route.asPath.includes("?tab=playlists");

  const queuedTrack = useMemo<RecursivePartial<Tracks>>(
    () => track ?? queue[0],
    [track, queue],
  );
  const {
    playing,
    trackLoading,
    handlePlayPauseToggle,
    isThisTrack,
    thisPlaylistIsQueued,
  } = useMusicPlayer(queuedTrack, queue, playlist);

  const showPlayPause = useMemo<boolean>(
    () => (playlist && !track ? thisPlaylistIsQueued : isThisTrack),
    [playlist, track, thisPlaylistIsQueued, isThisTrack],
  );
  const alt = `Cover art for ${title}; a ${
    playlist ? playlist.type : "record"
  } by ${user.name}`;

  return (
    <Flex sx={{ flexDirection: "column", zIndex: "0" }}>
      <Box
        sx={{
          transition: "0.2s",
          transform: hovering ? "translateY(-2px)" : null,
        }}
      >
        <StyledAspectRatio>
          <Flex
            onMouseOver={() => setHovering(true)}
            onMouseLeave={() => setHovering(false)}
            sx={{ width: "100%", height: "100%" }}
          >
            <NextImage
              width={500}
              height={500}
              objectFit="cover"
              draggable="false"
              src={imgSrc}
              quality={40}
              placeholder="blur"
              blurDataURL={imgSrc}
              alt={alt}
              sx={{
                borderRadius: "none",
                userSelect: "none",
                "&:active": {
                  opacity: "0.8",
                },
              }}
            />
            <Flex
              sx={{
                position: "absolute",
                bottom: 0,
                left: 0,
                height: "100%",
                width: "100%",
              }}
            >
              <NextLink scroll={false} href={imgLink} passHref legacyBehavior>
                <Link
                  sx={{
                    visibility: hovering ? "visible" : "hidden",
                    position: "absolute",
                    top: 0,
                    width: "100%",
                    height: "100%",
                    background:
                      "linear-gradient(to top, #000000CC, #000000CC 0%, transparent 25%)",
                    zIndex: 0,
                    "&:hover": { opacity: 1 },
                  }}
                  href={imgLink}
                ></Link>
              </NextLink>
              <Flex
                sx={{
                  p: 2,
                  justifyContent: "space-between",
                  alignItems: "flex-end",
                  width: "100%",
                }}
              >
                <PlayPauseButton
                  hovering={hovering}
                  playing={playing && showPlayPause}
                  loading={trackLoading && isThisTrack}
                  handlePlayPauseToggle={handlePlayPauseToggle}
                  isOnTrackItem={true}
                  isThisTrack={showPlayPause}
                />

                {showTracksInPlaylistPill && (
                  <Flex sx={{ position: "absolute", bottom: 2, right: 2 }}>
                    <TracksInPlaylistPill playlist={playlist} />
                  </Flex>
                )}
                {track && hovering && (
                  <Flex>
                    <AddToBookmarksButton trackId={track.id} />
                    <AddToPlaylistButton
                      // @ts-ignore
                      onClick={() => onAddToPlaylistClick(track)}
                    />
                  </Flex>
                )}
              </Flex>
            </Flex>
          </Flex>
        </StyledAspectRatio>
      </Box>
      <GridItemInfoSquidward
        title={title}
        titleLink={titleLink}
        user={user}
        hasCurrentListing={!!getCurrentListing(token)}
        token={token}
      />
    </Flex>
  );
};

export default GridItem;
