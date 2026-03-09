import { Box, Heading, Text } from "theme-ui";
import { StyledBackContinueButtons } from "./styles/styles";
import ImageInput from "@/components/styled/inputs/ImageInput";
import { MAX_FILE_SIZE_COVER_ART } from "@/constants/record";
import { IMAGE_UPLOAD_INPUT_TEXT } from "@/constants/forms";
import { useMemo } from "react";

const UploadArtwork = ({
  imageFile,
  imagePreview,
  imageError,
  error,
  removeImage,
  onImageFileChange,
  goBack,
  goForward,
}) => {
  const canContinue = useMemo(
    () => !!imageFile && !imageError && !error,
    [imageFile, imageError, error],
  );

  return (
    <Box>
      <Heading sx={{ textAlign: "left" }}>Upload Cover Art</Heading>

      <ImageInput
        text={IMAGE_UPLOAD_INPUT_TEXT(MAX_FILE_SIZE_COVER_ART)}
        file={imageFile}
        preview={imagePreview}
        error={imageError}
        onChange={onImageFileChange}
        removeImage={removeImage}
        styles={{ my: 3, width: 700 }}
      />

      <StyledBackContinueButtons
        goBack={goBack}
        goForward={goForward}
        continueDisabled={!canContinue}
      />
    </Box>
  );
};

export default UploadArtwork;
