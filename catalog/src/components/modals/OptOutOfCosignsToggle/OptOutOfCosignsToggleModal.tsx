// Components
import { Button, Flex, Image, Link, Text } from "theme-ui";
import Banner from "@/components/styled/info/Banner";

// Hooks
import { useContext, useEffect, useState } from "react";

// Context
import { ModalContext } from "@/store";

// Utils
import { makeGqlRequest } from "@/utils/services";

// Constants
import { ACTIONS } from "@/constants/modals";

// Types
import {
  ToggleCosignOptOutForTrackDocument,
  ToggleCosignOptOutForUploadDocument,
} from "@/types/__generated__/hasura/types";
import { OptOutOfCosignsToggleModalProps } from "@/types/modals";

const OptOutOfCosignsToggleModal = ({
  trackId,
  uploadId,
  optedOut,
  dispatch,
  refetchToken,
  refetchUploads,
}: OptOutOfCosignsToggleModalProps) => {
  const [toggleOptOutError, setToggleOptOutError] = useState(null);
  const { closeModal } = useContext(ModalContext);

  const title = `Opt ${optedOut ? "in to " : "out of "} cosigns`;
  const description = optedOut
    ? "Opt into cosigns to provide an affordable way for fans to support your music on Catalog while upholding the value and 1-of-1 nature of Catalog records. If you change your mind, you can opt out anytime before January 11th, 2024."
    : "Opting out will prevent your record from being cosigned on L2. You can opt back in at anytime.";
  useEffect(
    () => dispatch({ type: ACTIONS.SET_TITLE, payload: { title } }),
    [],
  );

  const toggleCosignOptOut = async () => {
    setToggleOptOutError(null);
    try {
      const optOut = !optedOut;
      const query = trackId
        ? ToggleCosignOptOutForTrackDocument
        : ToggleCosignOptOutForUploadDocument;
      const vars = { optOut, trackId, uploadId };
      await makeGqlRequest(query, vars);
      refetchToken ? refetchToken() : refetchUploads();
      closeModal();
    } catch (e) {
      console.error({ e });
      setToggleOptOutError(e);
    }
  };

  return (
    <>
      <Text as="div" mb={5}>
        {description}
        <br />
        <br />
        <Link
          href="https://catalogworks.notion.site/What-are-cosigns-a1fc9ae6e73c4a02a21a830fbdfa6faa?pvs=4"
          target="_blank"
          sx={{ color: "text3" }}
        >
          Learn more{" "}
          <Image
            src="/assets/icons/misc/link-arrow-gray.svg"
            alt="Link arrow"
            sx={{ ml: -1, verticalAlign: "bottom" }}
          />
        </Link>
      </Text>

      <Flex sx={{ justifyContent: "center" }}>
        <Button onClick={closeModal} variant="secondary" mr={4}>
          Cancel
        </Button>
        <Button onClick={toggleCosignOptOut}>
          Opt {optedOut ? "in" : "out"}
        </Button>
      </Flex>
      {toggleOptOutError && (
        <Banner color="red" text={toggleOptOutError.message} />
      )}
    </>
  );
};

export default OptOutOfCosignsToggleModal;
