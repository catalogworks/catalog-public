import { Box, Grid, Heading, Image, Link, Text } from "theme-ui";
import styles from "./PressingRecord.module.css";
import Spinner from "@/components/Spinner";

// Utils
import { getEtherscanUrlForTx } from "@/utils/web3Lite";

const PressingRecord = ({ txHash, numAttempts }) => {
  return (
    <Grid variant="fullscreen">
      <Box sx={{ textAlign: "center" }}>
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
            src={"../assets/other/pressingRecord.svg"}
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

        <Box my={6}></Box>

        <Heading>Pressing your Catalog record</Heading>
        <Text as="div" sx={{ mb: 4, color: "text3" }}>
          Please stay on this screen until your record is pressed
        </Text>

        {txHash ? (
          <Link
            href={getEtherscanUrlForTx(txHash)}
            target="_blank"
            sx={{ textDecoration: "underline" }}
          >
            View transaction on Etherscan
          </Link>
        ) : (
          <Spinner />
        )}
      </Box>
    </Grid>
  );
};

export default PressingRecord;
