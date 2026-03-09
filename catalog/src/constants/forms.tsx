/* eslint-disable no-useless-escape */
import { Heading, Image, Text } from "theme-ui";

// Numbers
export const AMOUNT_PATTERN = /^[0-9]*(?:\.[0-9]{0,4})?$|^$/;
export const PERCENTAGE_PATTERN = /^([0-9]|[1-9][0-9]|100)$|^$/;
export const TRACK_NUMBER_PATTERN = /^([0-9]|[1-9][0-9]|100)$|^$/;

// Text
// NOTE: ALPHA_NUM_PATTERN_MOD is tweaked to allow empty strings to register
export const ALPHA_NUM_PATTERN_MOD = /^[ a-zA-Z0-9-]{1,100}$|^$/;
export const ALPHA_NUM_PATTERN = /^[ a-zA-Z0-9-]{1,100}$/; // matches for 100 characters
export const ALPHA_NUM_PATTERN_NO_SPACE = /^[a-zA-Z0-9-]{1,30}$/; // matches for 30 characters
export const LOWERCASE_ALPHA_NUM_PATTERN = /^[a-z0-9-]{1,100}$/; // matches for 100 characters
export const EMAIL_PATTERN =
  /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;

export const IMAGE_UPLOAD_INPUT_TEXT = (maxFileSize) => (
  <>
    <Image
      alt="upload cover art"
      sx={{
        size: 50,
        userSelect: "none",
      }}
      src={`/assets/icons/misc/upload-cover-art.svg`}
    />
    <Heading>Drag & drop to add cover art</Heading>
    <Text sx={{ color: "text2" }}>
      The visual complement to your record.
      <br />
      Only upload artwork you have the rights to use.
      <br />
    </Text>
    <span sx={{ display: "inline-block", mt: 6, fontSize: 1, color: "text3" }}>
      Catalog supports .png and .jpg files. <br />
      1:1 dimensions, 1000 x 1000px minimum, up to {maxFileSize} MB
    </span>
  </>
);
