// Components
import {
  Box,
  Flex,
  IconButton,
  Image,
  Input,
  Link,
  Paragraph,
  Text,
} from "theme-ui";
import GreyDot from "@/components/styled/info/GreyDot";
import NextImage from "next/legacy/image";
import NextLink from "next/link";

import s from "@/components/Pages/Playlists/components/StickyHeader.module.css";

export const StyledInfo = ({ children }) => (
  <Flex
    sx={{
      flexDirection: "column",
      ml: [0, 0, 6],
      mt: [6, 6, 0],
      alignItems: ["center", "center", "flex-start"],
      justifyContent: "flex-start",
      textAlign: ["center", "center", "left"],
    }}
  >
    {children}
  </Flex>
);

export const StyledStickyHeader = ({ children }) => (
  <Box
    className={s.stickyHeaderTransition}
    sx={{
      mb: 0,
      position: "fixed",
      top: 51,
      height: "50px",
      bg: "background",
      userSelect: "none",
      zIndex: 200,
      borderBottom: "1px solid",
      borderColor: "border1",
      width: "100%",
    }}
  >
    {children}
  </Box>
);

export const StyledTitle = ({ styles = {}, title }) => (
  <Text
    color="text"
    sx={{
      fontSize: title.length < 30 ? [5, 5, 6] : [4, 5, 6],
      pr: [0, 0, 6],
      boxSizing: "border-box",
      fontVariationSettings: `'wght' 500`,
      whiteSpace: "nowrap",
      textOverflow: "ellipsis",
      overflow: "hidden",
      ...styles,
    }}
  >
    {title}
  </Text>
);

export const StyledTypeAndCreator = ({ type, creator }) => (
  <Text
    sx={{
      fontSize: [2, 4, 4],
      mb: 2,
      color: "text3",
    }}
  >
    {type} by
    <NextLink href={`/${creator.handle}`} passHref legacyBehavior>
      <Link sx={{ fontSize: [2, 4, 4] }}> {creator.name}</Link>
    </NextLink>
  </Text>
);

export const StyledInfoHeader = ({ playlistLength, styles, durationMin }) => (
  <Flex
    sx={{
      flexDirection: "row",
      placeItems: "center",
      fontSize: [1, 1, 1],
      color: "text3",
      mb: 2,
      ml: 3,
      fontVariationSettings: `'wght' 450`,
      letterSpacing: ".05em",
      whiteSpace: "nowrap",
      pb: 0,
      ...styles,
    }}
  >
    <>
      {`${playlistLength} TRACK${playlistLength > 1 ? "S" : ""}`}
      {GreyDot(3)}
      {`${durationMin} MINUTE${durationMin > 1 ? "S" : ""}`}
    </>
  </Flex>
);

export const StyledLengthAndDuration = ({
  playlistLength,
  durationMin,
  creator = null,
  isMobile = false,
  styles = {},
  type = null,
}) => (
  <Flex
    sx={{
      flexDirection: "row",
      placeItems: "center",
      fontSize: [0, 1, 1],
      color: "#ABABAB",
      fontVariationSettings: `'wght' 450`,
      letterSpacing: ".05em",
      ...styles,
    }}
  >
    {type && <>{type.toUpperCase()}</>}

    {creator && (
      <>
        {GreyDot(3)}
        {creator?.name.toUpperCase()}
      </>
    )}

    {!isMobile && (
      <>{`${playlistLength} TRACK${playlistLength > 1 ? "S" : ""}`}</>
    )}
    {durationMin && (
      <>
        {GreyDot(3)}
        {`${durationMin} MINUTE${durationMin > 1 ? "S" : ""}`}
      </>
    )}
  </Flex>
);

export const StyledDescription = ({ description }) => (
  <Paragraph
    sx={{
      boxSizing: "border-box",
      fontVariationSettings: `'wght' 300`,
      whiteSpace: "pre-wrap",
      mt: 3,
    }}
  >
    {description}
  </Paragraph>
);

export const StyledFileInputText = ({ children }) => (
  <Box
    sx={{
      color: "text3",
      cursor: "pointer",
      textAlign: "center",
      zIndex: 50,
      px: 3,
    }}
  >
    {children}
  </Box>
);

export const StyledClose = ({ onClick }) => (
  <IconButton
    sx={{
      position: "absolute",
      top: 2,
      right: 2,
      webkitTransition: "-webkit-transform .8s ease-in-out",
      transition: `transform 6s ease-in`,
      opacity: 0.5,
      "&:hover": {
        opacity: 1,
        transform: [null, "rotate(3600deg)"],
        transition: "transform 30s ease-in",
        willChange: "transform",
      },
    }}
    onClick={onClick}
  >
    <Image
      width={64}
      height={64}
      alt="close"
      src="/assets/icons/misc/close.svg"
    />
  </IconButton>
);

export const StyledImagePreview = ({ src }) => (
  <Flex sx={{ justifyContent: "center" }}>
    <NextImage
      width={172}
      height={172}
      objectFit="cover"
      draggable="false"
      priority
      src={src}
      placeholder="blur"
      blurDataURL={src}
      alt="Cover art for your playlist"
      sx={{
        borderRadius: "4px",
      }}
    />
  </Flex>
);

export const StyledImageFileInput = ({ accept, onChange, red = false }) => (
  <Input
    type="file"
    required
    accept={accept}
    onChange={onChange}
    sx={{
      zIndex: 100,
      position: "absolute",
      top: "0",
      left: "0",
      height: "100%",
      textIndent: "-999em",
      margin: 0,
      cursor: "pointer",
      borderColor: red ? "red" : "border1",
      "&:focus": {
        borderColor: "border2",
      },
    }}
  />
);

export const StyledDragHandle = ({ isDragging, isOver }) => {
  return (
    <IconButton
      sx={{
        flexShrink: "0",
        userSelect: "none",
        minWidth: "44px",
        height: "38px",
        borderRadius: "sm",
        cursor: "move",
      }}
    >
      <Image
        width={20}
        height={20}
        alt="drag"
        src="/assets/icons/misc/handle.svg"
      />
    </IconButton>
  );
};
