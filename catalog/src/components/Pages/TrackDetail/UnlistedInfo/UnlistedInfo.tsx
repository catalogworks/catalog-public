// Components
import { Box, Flex, Heading, Text } from "theme-ui";
import DownloadAndRemoveListingButtons from "../OwnerActions/DownloadAndRemoveListingButtons";
import UpdateAndRemoveOfferButtons from "../Offers/UpdateAndRemoveOfferButtons";
import StyledActionButton from "@/components/styled/buttons/ActionButton";
import StyledActionButtonRefresh from "../ActionButtonRefresh";

// Context
import { UserContext } from "@/store/UserContext";

// Hooks
import { useAccount } from "wagmi";
import { useContext } from "react";
import { useNetworkSwitch } from "@/hooks/useNetworkSwitch";

// Utils
import { getIsCnft } from "@/utils/records";
import { getUsersActiveOffer } from "@/utils/offers";

// Constants
import {
  CREATE_ASK_MODAL,
  CREATE_OFFER_MODAL,
  CREATE_V3_AUCTION_MODAL,
  REMOVE_OFFER_MODAL,
} from "@/constants/modals";

// Types
import type { Squidward_Token } from "@/types/__generated__/hasura/types";
import type { UserContextType } from "@/types/store";

type UnlistedInfoProps = {
  token: Partial<Squidward_Token>;
  actionButtonDisabled: boolean;
  creatingOffer: boolean;
  removingOffer: boolean;
  creatingAsk: boolean;
  creatingAuction: boolean;
  handleCreateOfferClick: () => void;
  openRemoveOfferModal: () => void;
  handleFillAskClick: () => void;
  openCreateAskModal: () => void;
  openUpdateAskModal: () => void;
  openCreateV3AuctionModal: () => void;
  openRemoveAskModal: () => void;
};

const UnlistedInfo = ({
  token,
  actionButtonDisabled,
  creatingOffer,
  removingOffer,
  creatingAsk,
  creatingAuction,
  handleCreateOfferClick,
  openRemoveOfferModal,
  openCreateAskModal,
  openCreateV3AuctionModal,
}: UnlistedInfoProps) => {
  const [{ isMobile }] = useContext<UserContextType>(UserContext);
  const { address } = useAccount();
  const { owner } = token || {};
  const isCnft = getIsCnft(token);
  const userIsOwner = address?.toLowerCase() === owner?.toLowerCase();
  const userHasActiveOffer = !!getUsersActiveOffer(token, address);
  const showMakeOfferButton = !isCnft && !userHasActiveOffer;
  const showUpdateAndRemoveOfferButtons =
    !isCnft && !userIsOwner && userHasActiveOffer;

  const { handleClick } = useNetworkSwitch();
  const handleActionClick = async (action: string) => {
    switch (action) {
      case CREATE_V3_AUCTION_MODAL:
        return handleClick(openCreateV3AuctionModal);
      case CREATE_ASK_MODAL:
        return handleClick(openCreateAskModal);
      case CREATE_OFFER_MODAL:
        return handleClick(handleCreateOfferClick);
      case REMOVE_OFFER_MODAL:
        return handleClick(openRemoveOfferModal);
    }
  };

  return (
    <>
      <Heading sx={{ mb: 2 }}>Listing Info</Heading>
      <Box sx={{ variant: "boxes.default", p: 5 }}>
        <>
          <Flex
            sx={{
              flexDirection: ["column", "row", "row"],
              alignItems: [null, "center", "center"],
              justifyContent: isCnft ? "center" : "space-between",
              gap: 4,
            }}
          >
            {userIsOwner ? (
              <>
                <StyledActionButton
                  onClick={() => handleActionClick(CREATE_V3_AUCTION_MODAL)}
                  disabled={actionButtonDisabled}
                  actionLoading={creatingAuction}
                  loadingText="Creating auction"
                  defaultText="Create auction"
                />
                <StyledActionButton
                  onClick={() => handleActionClick(CREATE_ASK_MODAL)}
                  disabled={actionButtonDisabled}
                  actionLoading={creatingAsk}
                  loadingText="Setting price"
                  defaultText="Set price"
                  variant="secondary"
                />
              </>
            ) : (
              <>
                <Box sx={{ alignSelf: "center" }}>
                  <Text sx={{ color: "text2", fontSize: [2, 3] }}>
                    This record is not listed for sale
                  </Text>
                </Box>
                {showMakeOfferButton && (
                  <StyledActionButtonRefresh
                    onClick={() => handleActionClick(CREATE_OFFER_MODAL)}
                    disabled={actionButtonDisabled}
                    actionLoading={creatingOffer}
                    loadingText="Sending offer"
                    defaultText="Make an offer"
                  />
                )}
              </>
            )}
          </Flex>
          {userIsOwner && !isMobile ? (
            <DownloadAndRemoveListingButtons
              showRemoveListingButton={false}
              track={token?.track}
            />
          ) : (
            showUpdateAndRemoveOfferButtons && (
              <UpdateAndRemoveOfferButtons
                actionButtonDisabled={actionButtonDisabled}
                creatingOffer={creatingOffer}
                removingOffer={removingOffer}
                handleCreateOfferClick={() =>
                  handleActionClick(CREATE_OFFER_MODAL)
                }
                openRemoveOfferModal={() =>
                  handleActionClick(REMOVE_OFFER_MODAL)
                }
              />
            )
          )}
        </>
      </Box>
    </>
  );
};

export default UnlistedInfo;
