// Components
import { Flex, Link, Image, Text } from "theme-ui";
import NextImage from "next/legacy/image";
import StyledActionButton from "../../../styled/buttons/ActionButton";

// Utils
import { getIpfsUri } from "@/utils/ipfs";
import { forwardRef } from "react";

// Hooks
import { useRouter } from "next/router";

export const StyledMiniPlaylistDetail = ({
  playlist,
  trackIsInPlaylist,
  closeModal,
  handleToggleTrackInPlaylistClick,
}) => {
  const router = useRouter();

  const handleRouteChange = (e) => {
    e.preventDefault();
    router.push(`/playlists/${playlist.id}`);
    closeModal();
  };

  // @ts-ignore
  // eslint-disable-next-line react/display-name
  const PlaylistLink = forwardRef(({ title, href }, ref) => {
    return (
      // @ts-ignore
      <Link href={href} onClick={(e) => handleRouteChange(e)} ref={ref}>
        <Text
          as="div"
          sx={{
            fontSize: [3, 4],
            whiteSpace: "nowrap",
            textOverflow: "ellipsis",
            overflow: "hidden",
            pr: 4,
          }}
        >
          {title}
        </Text>
      </Link>
    );
  });

  return (
    <Flex
      sx={{
        my: 5,
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <Flex sx={{ flex: "none" }}>
        <NextImage
          width={60}
          height={60}
          alt={`Cover art for ${playlist.title}, a ${playlist.type} by ${playlist.creator.name}`}
          layout="fixed"
          draggable="false"
          src={getIpfsUri(playlist.ipfs_hash_cover_img)}
          sx={{
            borderRadius: "4px",
          }}
        />
        <Flex
          sx={{
            flexDirection: "column",
            justifyContent: "center",
            flexShrink: 1,
            ml: 3,
            overflow: "hidden",
            maxWidth: "180px",
          }}
        >
          <Flex sx={{ alignItems: "center" }}>
            {playlist.isPrivate && (
              <Image
                // @ts-ignore
                layout="fixed"
                alt="lock"
                src="/assets/icons/misc/private.svg"
                sx={{ flexShrink: 0 }}
              />
            )}
            <PlaylistLink
              // @ts-ignore
              title={playlist.title}
              sx={{
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            />
          </Flex>
          <Text as="div" color="text3" sx={{ fontSize: 1 }}>
            {playlist.tracks.length} track
            {playlist.tracks.length > 1 ? "s" : ""}
          </Text>
        </Flex>
      </Flex>

      <StyledActionButton
        defaultText={trackIsInPlaylist ? "Added" : "Add to playlist"}
        variant={trackIsInPlaylist ? "yellowSecondarySmall" : "secondarySmall"}
        disabled={trackIsInPlaylist && playlist.tracks.length === 1}
        onClick={() => handleToggleTrackInPlaylistClick(playlist)}
        styles={{ flexShrink: 0 }}
      />
    </Flex>
  );
};
