// Components
import { Checkbox, Flex, Grid, Label, Text, Link } from "theme-ui";
import styles from "@/components/Pages/Upload/components/UploadMetadata/UploadMetadata.module.css";
import StyledActionButton from "@/components/styled/buttons/ActionButton";
import SquidWarning from "@/components/styled/info/SquidWarning";

// Hooks
import { useEffect, useState } from "react";
import useSquidProcessorStatus from "@/hooks/useSquidProcessorStatus";

// Constants
import { ACTIONS } from "@/constants/modals";

const PressRecordModalInner = ({ pressRecord, dispatch }) => {
  const [verifyData, setVerifyData] = useState(false);
  const [oneOfOne, setOneOfOne] = useState(false);
  const [TOS, setTOS] = useState(false);

  useEffect(() => {
    dispatch({
      type: ACTIONS.SET_TITLE,
      payload: { title: "Last step!" },
    });
  }, []);

  const readyToPress = verifyData && oneOfOne && TOS;
  const showSquidwardWarning = useSquidProcessorStatus("catalog");

  return (
    <>
      <Text as="div">
        Your record details are permanent and cannot be changed after your
        record is pressed.
      </Text>

      <Grid columns={1} my={5}>
        <Flex sx={{ alignItems: "flex-start" }}>
          <Label sx={{ flexShrink: 0, mt: "2px" }}>
            <Checkbox
              name="oneOfOne"
              // @ts-ignore
              value={oneOfOne}
              onChange={() => setOneOfOne(!oneOfOne)}
              className={styles.metadataCheckbox}
            />
          </Label>
          <Text as="div" ml={2}>
            I've checked the audio, artwork, title, notes, and resale royalty to
            ensure everything is correct
          </Text>
        </Flex>
        <Flex sx={{ alignItems: "flex-start" }}>
          <Label sx={{ flexShrink: 0, mt: "2px" }}>
            <Checkbox
              name="verifyData"
              // @ts-ignore
              value={verifyData}
              onChange={() => setVerifyData(!verifyData)}
              className={styles.metadataCheckbox}
            />
          </Label>
          <Text as="div" ml={2}>
            By minting a 1/1 on Catalog, I'm committing to not minting identical
            audio in other places
          </Text>
        </Flex>
        <Flex sx={{ alignItems: "center", mb: 3 }}>
          <Label sx={{ mt: 0, width: "auto" }}>
            <Checkbox
              name="TOS"
              // @ts-ignore
              value={TOS}
              onChange={() => setTOS(!TOS)}
              className={styles.metadataCheckbox}
            />
          </Label>
          <Text as="div" ml={2}>
            I agree to Catalog’s{" "}
            <Link
              target="_blank"
              href="https://beta.catalog.works/terms"
              rel="noopener noreferrer"
            >
              <u>Terms of Service</u>
            </Link>
          </Text>
        </Flex>
      </Grid>

      <StyledActionButton
        onClick={pressRecord}
        disabled={!readyToPress}
        defaultText="Press this record"
      />
      {showSquidwardWarning && (
        <SquidWarning text="Your record may not show up right after minting, but it will soon." />
      )}
    </>
  );
};

export default PressRecordModalInner;
