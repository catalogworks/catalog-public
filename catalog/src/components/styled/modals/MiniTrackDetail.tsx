// Components
import { Box, Flex, Text } from "theme-ui";
import Image from "next/legacy/image";

// Utils
import { getIpfsUri } from "@/utils/ipfs";

const StyledMiniTrackDetail = ({ track }) => (
  <Flex sx={{ mb: 3, height: "80px" }} data-testid="mini-track-desc">
    <Box sx={{ borderRadius: "sm", overflow: "hidden", flexShrink: 0 }}>
      <Image
        width={80}
        height={80}
        objectFit="cover"
        alt={`Cover art for ${track.title} by ${track.artist.name}`}
        layout="fixed"
        placeholder="blur"
        blurDataURL={getIpfsUri(track.ipfs_hash_lossy_artwork)}
        src={getIpfsUri(track.ipfs_hash_lossy_artwork)}
      />
    </Box>
    <Flex
      sx={{
        flexDirection: "column",
        justifyContent: "center",
        flexShrink: 1,
        ml: 4,
      }}
    >
      <Text
        as="div"
        sx={{
          fontSize: [3, 4],
          whiteSpace: "nowrap",
          textOverflow: "ellipsis",
          overflow: "hidden",
        }}
      >
        {track.title}
      </Text>
      <Text as="div" color="text3" sx={{ fontSize: 3 }}>
        {track.artist.name}
      </Text>
    </Flex>
  </Flex>
);

export default StyledMiniTrackDetail;
