import { Box, Flex, Grid, IconButton, Image, Input } from "theme-ui";
import NextImage from "next/legacy/image";
import { SUPPORTED_IMAGE_FORMATS } from "@/constants/playlist";
// * This component isn't currently being used because of how the upload flow
// * is designed, but I think we should switch to it after that flow gets a revamp
// import StyledInputError from 'components/styled/inputs/InputError'

const StyledClose = ({ onClick }) => (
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
      alt="close"
      width={64}
      height={64}
      src="/assets/icons/misc/close.svg"
    />
  </IconButton>
);

const StyledFileInputText = ({ children }) => (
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
const StyledImagePreview = ({ src, error }) => (
  <Flex sx={{ justifyContent: "center" }}>
    <NextImage
      width={250}
      height={250}
      objectFit="cover"
      draggable="false"
      priority
      src={src}
      placeholder="blur"
      blurDataURL={src}
      alt="Cover art for your space"
      sx={{
        border: error && "1px solid red",
        borderRadius: "4px",
      }}
    />
  </Flex>
);
const StyledImageFileInput = ({ accept, onChange }) => (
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
      border: "0px solid",
      borderColor: "border1",
      "&:focus": {
        borderColor: "border2",
      },
    }}
  />
);

const ImageInput = ({
  text,
  file,
  preview,
  error,
  onChange,
  removeImage,
  styles,
}) => {
  return (
    <>
      <Grid
        sx={{
          position: "relative",
          placeItems: "center",
          bg: "surface1",
          borderRadius: "md",
          height: "325px",
          my: 3,
          border: "2px solid",
          borderColor: error ? "red" : "border1",
          ...styles,
        }}
      >
        {file ? (
          <Grid columns={"1fr 2fr 1fr"}>
            <Box></Box>
            <StyledImagePreview src={preview} error={error} />
            <StyledClose onClick={removeImage} />
          </Grid>
        ) : (
          <Box>
            <StyledImageFileInput
              accept={SUPPORTED_IMAGE_FORMATS}
              onChange={onChange}
            />
            <StyledFileInputText>{text}</StyledFileInputText>
          </Box>
        )}
      </Grid>
      {/* {error && (
        <StyledInputError text={error?.message ?? JSON.stringify(error)} />
      )} */}
    </>
  );
};

export default ImageInput;
