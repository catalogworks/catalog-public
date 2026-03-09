// Components
import { Box } from "theme-ui";
import Image from "next/image";
import CoverArtLightbox from "./CoverArtLightbox";

// Store
import { OverlayContext } from "@/store/OverlayContext";

// Hooks
import { useContext } from "react";

// Types
import { OverlayContextType } from "@/types/store";
type CoverArtProps = { imgSrc: string; lossyImgSrc: string; alt: string };

const CoverArt = ({ imgSrc, lossyImgSrc, alt }: CoverArtProps) => {
  const { overlayIsOpen, openOverlay } =
    useContext<OverlayContextType>(OverlayContext);

  return (
    <Box
      sx={{
        flexShrink: "0",
        lineHeight: "1",
        display: "inherit",
        alignSelf: "center",
      }}
    >
      <Image
        onClick={openOverlay}
        width={0}
        height={0}
        src={lossyImgSrc}
        alt={alt}
        priority={true}
        placeholder="blur"
        blurDataURL={lossyImgSrc}
        draggable={false}
        sizes="100vw"
        sx={{
          width: ["100vw", "500px", "500px"],
          height: ["100vw", "500px", "500px"],
          p: [4, 0, 0],
          userSelect: "none",
          cursor: "pointer",
          objectFit: "cover",
          overflow: "hidden",
        }}
      />

      {overlayIsOpen && (
        <CoverArtLightbox>
          <Image
            width={0}
            height={0}
            src={imgSrc}
            alt={alt}
            priority={true}
            placeholder="blur"
            blurDataURL={lossyImgSrc}
            draggable={false}
            sizes="100vw"
            sx={{
              width: ["90vw", "80vh", "80vh"],
              height: ["90vw", "80vh", "80vh"],
              borderRadius: "xs",
              userSelect: "none",
              objectFit: "cover",
              overflow: "hidden",
            }}
          />
        </CoverArtLightbox>
      )}
    </Box>
  );
};

export default CoverArt;
