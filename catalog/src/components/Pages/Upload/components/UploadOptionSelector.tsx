import { useState } from "react";
import NextLink from "next/link";
import { Button, Flex, Grid, Heading, Image } from "theme-ui";

const ICON_SIZE = 28;
const UPLOADS_ICON_SRC = "/assets/icons/misc/your-uploads.svg";
const SPLITS_ICON_SRC = "/assets/icons/misc/split.svg";
const GUIDE_ICON_SRC = "/assets/icons/misc/guide.svg";
const RECORD_ICON_SRC = "/assets/icons/misc/record-icon.svg";
const ARTIST_GUIDE_URL = "https://artists.catalog.community";

const UploadOptionFactory = ({
  children,
  href,
  target = "_self",
  imgSrc,
  disabled = false,
}) => {
  return (
    <NextLink href={href} target={target} passHref legacyBehavior>
      <Button
        variant="bigNav"
        disabled={disabled}
        sx={{
          m: 2,
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Image
          alt="upload-icon"
          draggable="false"
          width={ICON_SIZE}
          height={ICON_SIZE}
          mr={3}
          src={imgSrc}
        />
        {children}
      </Button>
    </NextLink>
  );
};

const NewRecordOption = ({ onClick }) => {
  const [hovering, setHovering] = useState(false);
  const hoverStyles = hovering
    ? {
        transform: "rotate(3600deg)",
        transition: "transform 30s ease-in",
        willChange: "transform",
      }
    : null;
  return (
    <Button
      onClick={onClick}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      variant="bigNav"
      sx={{
        m: 2,
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Image
        alt="record-icon"
        width={ICON_SIZE}
        height={ICON_SIZE}
        draggable="false"
        src={RECORD_ICON_SRC}
        sx={{
          webkitTransition: "-webkit-transform .8s ease-in-out",
          transition: `transform 6s ease-in`,
          mr: 3,
          ...hoverStyles,
        }}
      />
      New record
    </Button>
  );
};

const UploadOptionSelector = ({ setNavAudio, numUploads, name }) => (
  <Grid
    gap={["6%", "2%"]}
    sx={{
      mx: "auto",
      width: "90%",
      maxWidth: "widthSmall",
      placeItems: "center",
    }}
  >
    <Flex
      sx={{
        flexDirection: "column",
        height: "70vh",
        justifyContent: "center",
      }}
    >
      <Heading mb={3}>Welcome, {name}</Heading>
      <NewRecordOption onClick={setNavAudio} />
      <UploadOptionFactory href={"/press"} imgSrc={UPLOADS_ICON_SRC}>
        Your uploads ({numUploads})
      </UploadOptionFactory>
      <UploadOptionFactory href={"/splits"} imgSrc={SPLITS_ICON_SRC}>
        Your splits
      </UploadOptionFactory>
      <UploadOptionFactory
        href={ARTIST_GUIDE_URL}
        target="_blank"
        imgSrc={GUIDE_ICON_SRC}
      >
        Artist guide
      </UploadOptionFactory>
    </Flex>
  </Grid>
);

export default UploadOptionSelector;
