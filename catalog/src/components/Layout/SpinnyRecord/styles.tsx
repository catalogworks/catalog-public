import { MouseEventHandler } from "react";
import NextLink from "next/link";
import NextImage from "next/legacy/image";
// Hooks
import { useRouter } from "next/router";

// Components
import { Box, Flex, Grid, Image, Link, Text } from "theme-ui";

// Styles
import styles from "./SpinnyRecord.module.css";

type StyledFeatureProps = {
  maxWidth: number;
  children: React.ReactNode;
};

export const StyledFeature = ({ maxWidth, children }: StyledFeatureProps) => {
  const path = useRouter().asPath;
  const isPlaylist = path.includes("playlists");
  return (
    <Flex
      sx={{
        zIndex: 2,
        pointerEvents: "auto",
        width: "100%",
        position: "absolute",
        justifyContent: "center",
        alignItems: "center",
        flexDirection: ["column", "column", "row"],
        px: [0, 5, 5],
        maxWidth: maxWidth,
        pt: isPlaylist && [7, 0, 0],
      }}
    >
      {children}
    </Flex>
  );
};

type StyledDiscProps = {
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  children: React.ReactNode;
};

export const StyledDisc = ({
  onClick,
  onMouseEnter,
  onMouseLeave,
  children,
}: StyledDiscProps) => (
  <Grid
    onClick={onClick as unknown as MouseEventHandler<HTMLDivElement>}
    onMouseEnter={onMouseEnter}
    onMouseLeave={onMouseLeave}
    sx={{
      position: "relative",
      placeItems: "center",
      width: [300, 360],
      height: [300, 360],
      flexShrink: 0,
      borderRadius: "round",
      cursor: "pointer",
    }}
  >
    {children}
  </Grid>
);

export const StyledInfo = ({ children }) => (
  <Flex
    sx={{
      flexDirection: "column",
      ml: [0, 0, 7],
      mt: [6, 6, 0],
      textAlign: ["center", "center", "left"],
      maxWidth: ["auto", 600],
    }}
  >
    {children}
  </Flex>
);

type StyledCoverArtProps = {
  src: string;
  title: string;
  artistName: string;
  spinning: boolean;
};

export const StyledCoverArt = ({
  src,
  title,
  artistName,
  spinning,
}: StyledCoverArtProps) => (
  <Box
    sx={{
      position: "relative",
      width: [300, 360],
      height: [300, 360],
      overflow: "hidden",
      borderRadius: "round",
    }}
  >
    <Image
      src={src}
      alt={`Cover artwork for ${title} by ${artistName}`}
      className={spinning ? styles.rotating : styles.paused}
      sx={{
        minWidth: "100%",
        minHeight: "100%",
        height: "100%",
        objectFit: "cover",
        userSelect: "none",
        borderRadius: "round",
        border: "2px solid",
        borderColor: "background",
      }}
    />
  </Box>
);

export const StyledRecordGrooves = () => (
  <Box sx={{ position: "absolute", width: [300, 360], height: [300, 360] }}>
    <NextImage
      src="/assets/other/recordLines.svg"
      draggable="false"
      objectFit="cover"
      layout="fill"
      sx={{
        position: "relative",
        userSelect: "none",
      }}
    />
  </Box>
);

export const StyledTitle = ({ title, fontSize, href }) => (
  <NextLink href={href} legacyBehavior>
    <Link
      color="text"
      sx={{
        fontSize: fontSize,
        boxSizing: "border-box",
        fontVariationSettings: `'wght' 500`,
        overflowWrap: "break-word",
        inlineSize: [400, "auto"],
        "&:hover": {
          textDecoration: "underline",
          opacity: 1,
          color: "text",
        },
        "&:active": {
          opacity: 0.8,
          textDecoration: "underline",
          color: "text",
        },
      }}
    >
      {title}
    </Link>
  </NextLink>
);

export const StyledArtist = ({ name, href }) => (
  <NextLink href={href} legacyBehavior>
    <Link
      sx={{
        fontSize: [5, 5, 7],
        "&:hover": {
          textDecoration: "underline",
          opacity: 1,
          color: "primary",
        },
        "&:active": {
          opacity: 0.8,
          textDecoration: "underline",
          color: "primary",
        },
      }}
    >
      {name}
    </Link>
  </NextLink>
);

export const StyledDuration = ({ timeElapsed, duration }) => (
  <Text
    as="div"
    sx={{
      color: "text3",
      fontFamily: "monospace",
      fontVariantNumeric: "tabular-nums",
      fontSize: 2,
      userSelect: "none",
      mt: 3,
    }}
  >
    {timeElapsed}/{duration}
  </Text>
);
