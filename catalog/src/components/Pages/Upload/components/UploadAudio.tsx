import * as Sentry from "@sentry/nextjs";
import { Box, Field, Heading, Image, Text } from "theme-ui";
import StyledBanner from "@/components/styled/info/Banner";
import { UploadFileInputStyles } from "./styles/UploadAudioStyles";
import {
  StyledFileUploadSection,
  StyledFileInputText,
  StyledUploadSuccessful,
  StyledBackContinueButtons,
} from "./styles/styles";

import { useState } from "react";

// Actions
import { checkAudioUpload, checkAudioUploadChunked } from "@/actions/tracks";

// Constants
import {
  SUPPORTED_AUDIO_FORMATS,
  MAX_FILE_SIZE_AUDIO,
} from "@/constants/record";
import { UNSUPPORTED_AUDIO_FORMAT_ERR } from "@/constants/errors";

// Utils
import { isFileTooLarge } from "@/utils/upload";

const UploadAudio = ({
  setAudioFile,
  setError,
  audioFile,
  clearAudio,
  goBack,
  goForward,
  uploadProgress,
  setUploadProgress,
}) => {
  const [checkingMinted, setCheckingMinted] = useState(false);
  const [hasBeenMinted, setHasBeenMinted] = useState(false);
  const [hasBeenUploaded, setHasBeenUploaded] = useState(false);
  const [fileSizeTooLarge, setFileSizeTooLarge] = useState(false);

  const onAudioFileChange = async (e) => {
    clearAudio();
    setFileSizeTooLarge(false);
    setHasBeenMinted(false);
    setHasBeenUploaded(false);

    const audioFile = e.target.files[0];

    if (!audioFile) return;

    if (!SUPPORTED_AUDIO_FORMATS.includes(audioFile.type) || !audioFile.type) {
      return setError(UNSUPPORTED_AUDIO_FORMAT_ERR);
    }

    if (isFileTooLarge(audioFile.size, MAX_FILE_SIZE_AUDIO)) {
      return setFileSizeTooLarge(true);
    }

    try {
      setCheckingMinted(true);
      setError(null);

      const payload = new FormData();
      payload.append("audioFile", audioFile);

      let minted = true;
      let uploaded = true;

      // Use chunked upload for files larger than 600MB
      if (audioFile.size > 600 * 1024 * 1024) {
        const { minted: mintedRes, uploaded: uploadedRes } =
          await checkAudioUploadChunked(payload, setUploadProgress);
        minted = mintedRes;
        uploaded = uploadedRes;
      } else {
        const { minted: mintedRes, uploaded: uploadedRes } =
          await checkAudioUpload(payload, setUploadProgress);
        minted = mintedRes;
        uploaded = uploadedRes;
      }
      // console.log({ minted, uploaded })
      setCheckingMinted(false);
      setUploadProgress(0);
      if (minted) return setHasBeenMinted(true);
      if (uploaded) return setHasBeenUploaded(true);

      // If all is good, set the audio file in parent state
      setAudioFile(audioFile);
    } catch (err) {
      console.error(err);
      Sentry.captureException(err);
      setCheckingMinted(false);
      setHasBeenMinted(false);
      setHasBeenUploaded(false);
      setError(err);
    }
  };

  const canContinue =
    !checkingMinted && !hasBeenMinted && !hasBeenUploaded && !!audioFile;

  return (
    <Box>
      <Heading sx={{ textAlign: "left" }}>Upload Audio</Heading>

      <StyledFileUploadSection>
        <Field
          // value={audioFile}
          type="file"
          required
          accept={SUPPORTED_AUDIO_FORMATS}
          onChange={onAudioFileChange}
          // @ts-ignore
          sx={{
            ...UploadFileInputStyles,
            cursor: checkingMinted ? "default" : "pointer",
          }}
          disabled={checkingMinted}
        />
        {canContinue ? (
          <StyledUploadSuccessful fileName={audioFile.name} />
        ) : (
          <>
            {checkingMinted ? (
              <StyledFileInputText>
                {uploadProgress !== 100 && (
                  <Heading m={1}>{uploadProgress}%</Heading>
                )}
                {uploadProgress < 30 && <Text as="div">Importing...</Text>}
                {uploadProgress >= 30 && uploadProgress < 80 && (
                  <Text as="div">
                    Checking if this file has already been minted...
                  </Text>
                )}
                {uploadProgress >= 80 && uploadProgress < 100 && (
                  <Text as="div">Finishing up...</Text>
                )}
                {uploadProgress === 100 && (
                  <Text as="div">Processing your file</Text>
                )}
              </StyledFileInputText>
            ) : (
              <StyledFileInputText>
                <Image
                  alt="upload audio"
                  sx={{
                    size: 42,
                    userSelect: "none",
                  }}
                  src={`/assets/icons/misc/upload-audio.svg`}
                />
                <Heading>Drag & drop to upload audio</Heading>
                At the core of every Catalog record is a lossless audio file.
                <br />
                Only upload audio that you have the rights to mint.
                <br />
                <span sx={{ pt: 6, fontSize: 1, color: "text3" }}>
                  Catalog supports .wav, .aiff, and .flac files up to{" "}
                  {MAX_FILE_SIZE_AUDIO} MB
                </span>
              </StyledFileInputText>
            )}
          </>
        )}
      </StyledFileUploadSection>

      <StyledBackContinueButtons
        goBack={goBack}
        goForward={goForward}
        backDisabled={checkingMinted}
        continueDisabled={!canContinue}
      />

      {fileSizeTooLarge && (
        <StyledBanner
          color="red"
          text={`This file is too large. Catalog supports audio up to ${MAX_FILE_SIZE_AUDIO} MB.`}
          styles={{
            mt: 5,
          }}
        />
      )}
      {hasBeenMinted && (
        <StyledBanner
          color="red"
          text="This record has already been minted"
          styles={{
            mt: 5,
          }}
        />
      )}
      {hasBeenUploaded && (
        <StyledBanner
          color="red"
          text="You've already uploaded this record"
          styles={{
            mt: 5,
          }}
        />
      )}
    </Box>
  );
};

export default UploadAudio;
