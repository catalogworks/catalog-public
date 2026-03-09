import { Box, Grid, Heading, Image, Text } from "theme-ui";
import styles from "./UploadLoading.module.css";

const UploadLoading = ({ uploadProgress }) => {
  return (
    <Grid
      sx={{
        position: "absolute",
        top: 0,
        left: 0,
        textAlign: "center",
        width: "100vw",
        height: "100vh",
        placeItems: "center",
      }}
    >
      <Box>
        <Grid
          sx={{
            mb: 7,
            position: "relative",
            placeItems: "center",
            height: 240,
          }}
        >
          <Image
            sx={{ position: "absolute" }}
            width={280}
            height={280}
            src={"../assets/other/uploadingRecord.svg"}
            className={styles.rotating}
          />
          <Image
            sx={{ position: "absolute" }}
            width={280}
            height={280}
            src={"../assets/other/uploadingRecordOutline.svg"}
            className={styles.rotatingReverse}
          />
        </Grid>
        <Heading
          sx={{
            fontSize: 6,
            fontFamily: "monospace",
            position: "absolute",
            top: 7,
            right: 5,
          }}
        >
          {uploadProgress}%
        </Heading>
        <Heading>
          Uploading your files to the InterPlanetary File System{" "}
        </Heading>

        <Text as="div" sx={{ mb: 4 }} color="text3">
          The InterPlanetary File System (IPFS) is a decentralized file storage
          network.
          <br />
          We use it to ensure your files have longevity online.
          <br /> Keep this window open, this may take a few minutes.
        </Text>
        {/* <Heading sx={{ fontSize: [6, 6], fontFamily: 'monospace' }}>{uploadProgress}%</Heading> */}
        {uploadProgress === 100 && (
          <Text as="div" mt={2}>
            Processing...
          </Text>
        )}
      </Box>
    </Grid>
  );
};

export default UploadLoading;
