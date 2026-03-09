// Components
import { Divider, Flex } from "theme-ui";
import DownloadButton from "./DownloadButton";
import StyledActionButton from "@/components/styled/buttons/ActionButton";

// Hooks
import { useContext } from "react";

// Context
import { UserContext } from "@/store/UserContext";

// Types
import { UserContextType } from "@/types/store";
import { Tracks } from "@/types/__generated__/hasura/types";

type DownloadAndRemoveListingButtonsProps = {
  track: Partial<Tracks>;
  showRemoveListingButton?: boolean;
  removingListing?: boolean;
  removingLoadingText?: string;
  removingDefaultText?: string;
  openRemoveListingModal?: () => void;
};

const DownloadAndRemoveListingButtons = ({
  track,
  showRemoveListingButton = true,
  removingListing,
  removingLoadingText,
  removingDefaultText,
  openRemoveListingModal,
}: DownloadAndRemoveListingButtonsProps) => {
  const [{ isMobile }] = useContext<UserContextType>(UserContext);
  return (
    <>
      <Divider my={4} />
      <Flex sx={{ gap: 4 }}>
        {!isMobile && <DownloadButton track={track} />}
        {showRemoveListingButton && (
          <StyledActionButton
            onClick={openRemoveListingModal}
            actionLoading={removingListing}
            loadingText={removingLoadingText}
            defaultText={removingDefaultText}
            variant="redSecondarySmall"
            styles={{
              width: "120px",
              height: "30px",
              bg: "transparent",
              border: "2px solid",
              borderColor: "red",
              cursor: "pointer",
              fontFamily: "body",
              fontSize: 1,
              opacity: 1,
              lineHeight: 0,
              py: 1,
              "&:disabled": {
                opacity: 0.5,
                cursor: "not-allowed",
              },
              "&:focus": {
                outline: "none",
              },
            }}
          />
        )}
      </Flex>
    </>
  );
};

export default DownloadAndRemoveListingButtons;
