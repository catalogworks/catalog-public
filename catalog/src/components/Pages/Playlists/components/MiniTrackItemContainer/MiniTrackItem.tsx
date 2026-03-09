// Components
import { Box, Flex, IconButton, Link, Text } from "theme-ui";
import StyledActionButton from "@/components/styled/buttons/ActionButton";
import { PlaylistTrack } from "./MiniTrackItemContainer";
import { StyledDragHandle } from "../../styles";
import NextLink from "next/link";
import Image from "next/legacy/image";

// Hooks
import { memo } from "react";
import { useDrag, useDrop } from "react-dnd";

// Constants
import { ItemType } from "./ItemType";

// Utils
import { getIpfsUri } from "@/utils/ipfs";
import type { Tracks } from "@/types/__generated__/hasura/types";

interface MiniTrackItemProps {
  track: Tracks;
  disableDelete: boolean;
  removeTrack: (trackId: string) => void;
  moveTrack: (id: string, atIndex: number) => void;
  findTrack: (id: string) => { track: PlaylistTrack; index: number };
  index: number;
}

interface DragItem {
  index: number;
  originalIndex: number;
  trackId: string;
}

const MiniTrackItem = memo(
  ({
    track,
    disableDelete,
    removeTrack,
    moveTrack,
    findTrack,
    index,
  }: MiniTrackItemProps) => {
    const originalIndex = findTrack(track.id).index;

    const [{ isDragging }, drag, preview] = useDrag({
      type: ItemType.TRACKITEM,
      item: () => {
        return { trackId: track.id, index, originalIndex };
      },
      collect: (monitor) => ({
        isDragging: monitor.isDragging(),
      }),
      end: (item, monitor) => {
        const { trackId: droppedId, originalIndex } = item;
        const didDrop = monitor.didDrop();
        if (!didDrop) {
          moveTrack(droppedId, originalIndex);
        }
      },
    });

    const [{ isOver }, drop] = useDrop(
      () => ({
        accept: ItemType.TRACKITEM,
        hover: (item: DragItem) => {
          if (item.trackId !== track.id) {
            const { index: overIndex } = findTrack(track.id);
            moveTrack(item.trackId, overIndex);
          }
        },
        collect: (monitor) => ({
          isOver: monitor.isOver(),
        }),
      }),
      [findTrack, moveTrack],
    );

    return (
      <Flex
        ref={(node) => {
          preview(drop(node));
        }}
        sx={{
          justifyContent: "start",
          alignItems: "center",
          color: "surface1",
          bg: isOver ? "surface2" : null,
          "&:hover": {
            bg: isOver && isDragging ? null : "surface2",
          },
        }}
      >
        <Flex
          sx={{
            width: "100%",
            alignItems: "center",
            opacity: isOver || isDragging ? "0%" : "100%",
          }}
        >
          <Flex
            sx={{
              my: 4,
              alignItems: "center",
              width: "100%",
            }}
          >
            <Box ref={drag}>
              <StyledDragHandle isDragging={isDragging} isOver={isOver} />
            </Box>

            <Flex>
              <Box
                sx={{
                  height: "60px",
                  borderRadius: "sm",
                  overflow: "hidden",
                }}
              >
                <Image
                  width={60}
                  height={60}
                  layout="fixed"
                  objectFit="cover"
                  src={getIpfsUri(track.ipfs_hash_lossy_artwork)}
                  alt={`Cover art for ${track.title} by ${track.artist.name}`}
                />
              </Box>

              <Flex
                sx={{
                  flexDirection: "column",
                  justifyContent: "center",
                  flexShrink: 1,
                  ml: 4,
                  maxWidth: "30ch",
                }}
              >
                <Text
                  as="div"
                  sx={{
                    fontSize: 3,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {track.title}
                </Text>
                <Text as="div" color="text3" sx={{ fontSize: 2 }}>
                  {track.artist.name}
                </Text>
              </Flex>
            </Flex>
          </Flex>
          <Flex>
            <NextLink
              href={`/${track.artist.handle}/${track.short_url}`}
              passHref
              legacyBehavior
            >
              <Link>
                {/* @ts-ignore */}
                <StyledActionButton
                  defaultText="View"
                  variant="secondarySmall"
                />
              </Link>
            </NextLink>
          </Flex>
          <Box sx={{ alignSelf: "center" }}>
            <IconButton
              disabled={disableDelete}
              onClick={() => removeTrack(track.id)}
              sx={{
                mx: 6,
                pt: 3,
                alignContent: "center",
                cursor: "pointer",
                opacity: 0.6,
                "&:hover": {
                  opacity: 1,
                },
                "&:disabled": {
                  opacity: 0.2,
                  cursor: "not-allowed",
                },
              }}
            >
              <Image
                src="/assets/icons/misc/close.svg"
                alt="Remove track"
                width={22}
                height={22}
              />
            </IconButton>
          </Box>
        </Flex>
      </Flex>
    );
  },
);

export default MiniTrackItem;
