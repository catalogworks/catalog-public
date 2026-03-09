import { Box } from "theme-ui";
import Image from "next/legacy/image";

// Utils
import { getIpfsUri } from "@/utils/ipfs";

const CoverArt = ({ ipfsHashLossyArtwork, alt, width, height }) => {
  const src = getIpfsUri(ipfsHashLossyArtwork);

  return (
    <Box sx={{ flexShrink: "0", lineHeight: "1", display: "inherit" }}>
      <Image
        width={width}
        height={height}
        objectFit="cover"
        src={src}
        alt={alt}
        priority
        placeholder="blur"
        blurDataURL={src}
        sx={{
          borderRadius: "xs",
          userSelect: "none",
          objectFit: "cover",
          overflow: "hidden",
        }}
      />
    </Box>
  );
};

export default CoverArt;
