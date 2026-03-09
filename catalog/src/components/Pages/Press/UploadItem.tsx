import { AspectRatio, Box, Link, Text, Flex } from "theme-ui";
import { UploadItemStyles, UploadItemTitleStyles } from "./styles";
// import PlayPauseButton from '@/components/PlayPauseButton'
import Spinner from "@/components/Spinner";
import NextImage from "next/legacy/image";
import NextLink from "next/link";
import { checkIfContentHashInRedis } from "@/actions/catalog";
import { getIpfsUri } from "@/utils/ipfs";
// import useMusicPlayer from '@/hooks/useMusicPlayer'
import { useState } from "react";

const UploadItem = ({ upload, uploads, openUploadDetail }) => {
  const [hovering, setHovering] = useState(false);
  const [mintTxPending, setMintTxPending] = useState(null);

  // const { playing, trackLoading, handlePlayPauseToggle } = useMusicPlayer(
  //   upload,
  //   uploads
  // )

  checkIfContentHashInRedis(upload.content_hash)
    .then((res) => setMintTxPending(res))
    .catch((err) => console.error(err));

  return (
    <Box
      onClick={() => openUploadDetail(upload)}
      sx={{ position: "relative", mb: [3, 3] }}
    >
      <AspectRatio
        ratio={1 / 1}
        onMouseEnter={() => setHovering(true)}
        onMouseLeave={() => setHovering(false)}
        // @ts-ignore
        sx={{ ...UploadItemStyles }}
      >
        <NextImage
          alt="artwork"
          width={400}
          height={400}
          objectFit="cover"
          src={getIpfsUri(upload.ipfs_hash_lossy_artwork)}
        />
        {/* <PlayPauseButton
          hovering={hovering}
          playing={playing}
          loading={trackLoading}
          isOnUploadItem={true}
          handlePlayPauseToggle={handlePlayPauseToggle}
        /> */}
      </AspectRatio>
      <Flex
        sx={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Box pt={3}>
          <Text
            as="div"
            onClick={() => openUploadDetail(upload)}
            // @ts-ignore
            sx={UploadItemTitleStyles}
          >
            {upload.title}
          </Text>
          <NextLink href={`/${upload.artist.handle}`} passHref legacyBehavior>
            <Link sx={{ fontSize: [3, 3], fontWeight: "200", color: "text3" }}>
              {upload.artist.name}
            </Link>
          </NextLink>
        </Box>
        <Box>{mintTxPending && <Spinner size={24} />}</Box>
      </Flex>
    </Box>
  );
};

export default UploadItem;
