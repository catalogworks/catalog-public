// Components
import { Box, Divider, Flex, Heading } from "theme-ui";
import StyledInfoItem from "@/components/styled/info/InfoItem";
import DownloadAndRemoveListingButtons from "@/components/Pages/TrackDetail/OwnerActions/DownloadAndRemoveListingButtons";
import UpdateAndRemoveOfferButtons from "../Offers/UpdateAndRemoveOfferButtons";
import StyledActionButtonRefresh from "../ActionButtonRefresh";
import SmallOfferButton from "../Offers/SmallOfferButton";

// Hooks
import { useNetworkSwitch } from "@/hooks/useNetworkSwitch";
import { useCurrency } from "@/hooks/useCurrency";
import { useAccount } from "wagmi";

// Utils
import { formatAmountWithSymbol } from "@/utils/bigNum";
import { getUsersActiveOffer } from "@/utils/offers";
import { getCurrentAsk } from "@/utils/asks";
import { getIsCnft } from "@/utils/records";

// Constants
import {
  CREATE_OFFER_MODAL,
  FILL_ASK_MODAL,
  REMOVE_ASK_MODAL,
  REMOVE_OFFER_MODAL,
  UPDATE_ASK_MODAL,
} from "@/constants/modals";

// Types
import type { Squidward_Token } from "@/types/__generated__/hasura/types";

type AskInfoProps = {
  token: Partial<Squidward_Token>;
  actionButtonDisabled: boolean;
  fillingAsk: boolean;
  creatingOffer: boolean;
  removingOffer: boolean;
  updatingAsk: boolean;
  removingAsk: boolean;
  handleCreateOfferClick: () => void;
  openRemoveOfferModal: () => void;
  handleFillAskClick: () => void;
  openUpdateAskModal: () => void;
  openRemoveAskModal: () => void;
};

const AskInfo = ({
  token,
  actionButtonDisabled,
  fillingAsk,
  updatingAsk,
  removingAsk,
  creatingOffer,
  removingOffer,
  handleCreateOfferClick,
  openRemoveOfferModal,
  handleFillAskClick,
  openUpdateAskModal,
  openRemoveAskModal,
}: AskInfoProps) => {
  const { address } = useAccount();
  const { owner } = token || {};
  const userIsOwner = address?.toLowerCase() === owner?.toLowerCase();
  const isCnft = getIsCnft(token);
  const ask = getCurrentAsk(token);
  const { currency } = useCurrency(ask?.currency_address);
  const userIsSeller = address?.toLowerCase() === ask?.seller?.toLowerCase();
  const formattedAskAmount = formatAmountWithSymbol(ask?.amount, currency);
  const userHasActiveOffer = !!getUsersActiveOffer(token, address);
  const showMakeOfferButton = !isCnft && !userHasActiveOffer && !userIsSeller;
  const showUpdateAndRemoveOfferButtons =
    !isCnft && !userIsSeller && userHasActiveOffer;

  const { handleClick } = useNetworkSwitch();
  const handleActionClick = async (action: string) => {
    switch (action) {
      case UPDATE_ASK_MODAL:
        return handleClick(openUpdateAskModal);
      case FILL_ASK_MODAL:
        return handleClick(handleFillAskClick);
      case REMOVE_ASK_MODAL:
        return handleClick(openRemoveAskModal);
      case CREATE_OFFER_MODAL:
        return handleClick(handleCreateOfferClick);
      case REMOVE_OFFER_MODAL:
        return handleClick(openRemoveOfferModal);
    }
  };

  return (
    <>
      <Heading mb={2}>Listing Info</Heading>
      <Box
        sx={{
          variant: "boxes.default",
          px: [4, 5],
          py: 5,
          mt: 2,
        }}
      >
        <Flex
          sx={{
            flexDirection: ["column", "row", "row"],
            justifyContent: "space-between",
            alignItems: [null, "center", "center"],
          }}
        >
          {ask && (
            <StyledInfoItem property="Price" value={formattedAskAmount} />
          )}
          {userIsOwner ? (
            // Update ask button
            <StyledActionButtonRefresh
              onClick={() => handleActionClick(UPDATE_ASK_MODAL)}
              disabled={actionButtonDisabled}
              actionLoading={updatingAsk}
              loadingText="Updating"
              defaultText="Update price"
            />
          ) : (
            <>
              {ask && (
                // Fill ask button
                <StyledActionButtonRefresh
                  onClick={() => handleActionClick(FILL_ASK_MODAL)}
                  disabled={actionButtonDisabled}
                  actionLoading={fillingAsk}
                  loadingText="Purchasing"
                  defaultText="Purchase"
                />
              )}
            </>
          )}
        </Flex>
        {userIsOwner && (
          <DownloadAndRemoveListingButtons
            showRemoveListingButton={userIsOwner && !!ask}
            openRemoveListingModal={() => handleActionClick(REMOVE_ASK_MODAL)}
            removingListing={removingAsk}
            removingLoadingText="Removing"
            removingDefaultText="Remove price"
            track={token?.track}
          />
        )}
        {showMakeOfferButton && (
          <>
            <Divider my={4} />
            <SmallOfferButton
              defaultText="Make offer"
              loadingText="Making offer"
              actionButtonDisabled={actionButtonDisabled}
              actionLoading={creatingOffer}
              onClick={() => handleActionClick(CREATE_OFFER_MODAL)}
            />
          </>
        )}
        {showUpdateAndRemoveOfferButtons && (
          <UpdateAndRemoveOfferButtons
            actionButtonDisabled={actionButtonDisabled}
            creatingOffer={creatingOffer}
            removingOffer={removingOffer}
            handleCreateOfferClick={() => handleActionClick(CREATE_OFFER_MODAL)}
            openRemoveOfferModal={() => handleActionClick(REMOVE_OFFER_MODAL)}
          />
        )}
      </Box>
    </>
  );
};

export default AskInfo;
