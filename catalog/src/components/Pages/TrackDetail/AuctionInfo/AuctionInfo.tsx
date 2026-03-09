// Components
import { Divider, Flex, Heading, Text } from "theme-ui";
import AuctionStatus from "./AuctionStatus";
import StyledInfoCard from "@/components/styled/info/InfoCard";
import StyledInfoItem from "@/components/styled/info/InfoItem";
import StyledHandleLink from "@/components/styled/links/HandleLink";
import AuctionSplitInfo from "../AuctionSplitInfo";
import TimeLeft from "./TimeLeft";
import DownloadAndRemoveListingButtons from "../OwnerActions/DownloadAndRemoveListingButtons";
import UpdateAndRemoveOfferButtons from "../Offers/UpdateAndRemoveOfferButtons";
import StyledActionButtonRefresh from "../ActionButtonRefresh";
import SmallOfferButton from "../Offers/SmallOfferButton";

// Hooks
import { useNetworkSwitch } from "@/hooks/useNetworkSwitch";
import { useAuctions } from "@/hooks/useAuctions";
import { useAccount } from "wagmi";

// Utils
import { getUsersActiveOffer } from "@/utils/offers";
import { getIsCnft } from "@/utils/records";

// Constants
import {
  APPROVE_AUCTION_MODAL,
  CANCEL_AUCTION_MODAL,
  CREATE_BID_FOR_AUCTION_MODAL,
  CREATE_OFFER_MODAL,
  REMOVE_OFFER_MODAL,
  SETTLE_AUCTION_MODAL,
  UPDATE_AUCTION_MODAL,
} from "@/constants/modals";

// Types
import type { Squidward_Token } from "@/types/__generated__/hasura/types";

type AuctionInfoProps = {
  token: Partial<Squidward_Token>;
  bidding: boolean;
  creatingOffer: boolean;
  removingOffer: boolean;
  updatingAuction: boolean;
  cancelingAuction: boolean;
  settlingAuction: boolean;
  acceptingSplitRequest: boolean;
  actionButtonDisabled: boolean;
  openUpdateAuctionModal: () => void;
  openCancelAuctionModal: () => void;
  handlePlaceBidClick: () => void;
  openAcceptSplitRequestModal: () => void;
  handleSettleAuctionClick: () => void;
  handleCreateOfferClick: () => void;
  openRemoveOfferModal: () => void;
};

const AuctionInfo = ({
  token,
  bidding,
  creatingOffer,
  removingOffer,
  updatingAuction,
  cancelingAuction,
  settlingAuction,
  acceptingSplitRequest,
  actionButtonDisabled,
  openUpdateAuctionModal,
  openCancelAuctionModal,
  handlePlaceBidClick,
  openAcceptSplitRequestModal,
  handleSettleAuctionClick,
  handleCreateOfferClick,
  openRemoveOfferModal,
}: AuctionInfoProps) => {
  const { address } = useAccount();
  const {
    auction,
    auctionEndingSoon,
    auctionIsOver,
    auctionSplitPercentageUi,
    countdown,
    curatorHandle,
    formattedCurrentBid,
    formattedReservePrice,
    isV3Auction,
    sellerHandle,
    showAcceptSplitRequestButton,
    showAuctionPending,
    showPlaceBidButton,
    userIsHighestBidder,
    userIsCurator,
    userIsSeller,
    userIsWinner,
    winner,
    winnerHandle,
  } = useAuctions(token, address);

  // @ts-ignore
  const { approved, current_bidder, seller } = auction || {};
  const showAuctionStatus = current_bidder && !auctionIsOver;
  const showAuctionStatusCard =
    (userIsHighestBidder && !auctionIsOver) ||
    userIsSeller ||
    userIsWinner ||
    showAuctionPending;
  const showUpdateAuctionButton =
    userIsSeller && !auctionIsOver && !current_bidder;
  const showCancelAuctionButton =
    (userIsSeller || (userIsCurator && approved)) && !current_bidder;
  const showActionButton =
    showAcceptSplitRequestButton ||
    auctionIsOver ||
    showUpdateAuctionButton ||
    showPlaceBidButton;
  const auctionPendingText = userIsCurator
    ? `You've received a split request for this record`
    : userIsSeller
      ? "Your split request is pending"
      : null;
  const showPendingAuctionSplit =
    !isV3Auction && auction && !approved && (userIsSeller || userIsCurator);
  const showReservePrice = formattedReservePrice && !current_bidder;

  const isCnft = getIsCnft(token);
  const userHasActiveOffer = !!getUsersActiveOffer(token, address);
  const showMakeOfferButton = !isCnft && !userHasActiveOffer && !userIsSeller;
  const showUpdateAndRemoveOfferButtons =
    !isCnft && !userIsSeller && !userIsCurator && userHasActiveOffer;

  const { handleClick } = useNetworkSwitch();
  const handleActionClick = async (action: string) => {
    switch (action) {
      case APPROVE_AUCTION_MODAL:
        return handleClick(openAcceptSplitRequestModal);
      case SETTLE_AUCTION_MODAL:
        return handleClick(handleSettleAuctionClick);
      case UPDATE_AUCTION_MODAL:
        return handleClick(openUpdateAuctionModal);
      case CANCEL_AUCTION_MODAL:
        return handleClick(openCancelAuctionModal);
      case CREATE_BID_FOR_AUCTION_MODAL:
        return handleClick(handlePlaceBidClick);
      case CREATE_OFFER_MODAL:
        return handleClick(handleCreateOfferClick);
      case REMOVE_OFFER_MODAL:
        return handleClick(openRemoveOfferModal);
    }
  };

  return (
    <>
      <Flex mb={2}>
        <Heading>Listing Info</Heading>
        {showAuctionStatus && (
          <AuctionStatus auctionEndingSoon={auctionEndingSoon} />
        )}
      </Flex>

      <Flex
        sx={{
          variant: "boxes.default",
          flexDirection: "column",
          p: 5,
          mt: 2,
        }}
      >
        <Flex
          sx={{
            flexDirection: ["column", "row", "row"],
            justifyContent: "space-between",
            alignItems: [null, "center", "center"],
            gap: 2,
          }}
        >
          {current_bidder && (
            <Flex sx={{ flexDirection: "row", gap: 6 }}>
              <StyledInfoItem
                property={auctionIsOver ? "Winning bid" : "Current bid"}
                value={formattedCurrentBid}
              />
              {auctionIsOver ? (
                <Flex sx={{ flexDirection: "column" }}>
                  <Text as="div" sx={{ color: "text3" }}>
                    Auction winner
                  </Text>
                  <StyledHandleLink
                    handle={winnerHandle}
                    userId={winner}
                    large={true}
                  />
                </Flex>
              ) : (
                <TimeLeft countdown={countdown} />
              )}
            </Flex>
          )}
          {showReservePrice && (
            <StyledInfoItem
              property="Reserve price"
              value={formattedReservePrice}
            />
          )}
          {showAcceptSplitRequestButton && (
            <StyledActionButtonRefresh
              onClick={() => handleActionClick(APPROVE_AUCTION_MODAL)}
              disabled={actionButtonDisabled}
              actionLoading={acceptingSplitRequest}
              loadingText="Accepting"
              defaultText="Accept request"
            />
          )}
          {auctionIsOver && (
            <StyledActionButtonRefresh
              onClick={() => handleActionClick(SETTLE_AUCTION_MODAL)}
              disabled={actionButtonDisabled}
              actionLoading={settlingAuction}
              loadingText="Settling"
              defaultText="Settle auction"
            />
          )}
          {showUpdateAuctionButton && (
            <StyledActionButtonRefresh
              onClick={() => handleActionClick(UPDATE_AUCTION_MODAL)}
              disabled={actionButtonDisabled}
              actionLoading={updatingAuction}
              loadingText="Updating"
              defaultText="Update reserve"
            />
          )}
          {showPlaceBidButton && (
            <StyledActionButtonRefresh
              onClick={() => handleActionClick(CREATE_BID_FOR_AUCTION_MODAL)}
              disabled={actionButtonDisabled}
              actionLoading={bidding}
              loadingText="Bidding"
              defaultText="Place bid"
            />
          )}
        </Flex>

        <AuctionSplitInfo
          token={token}
          auction={auction}
          auctionSplitPercentageUi={auctionSplitPercentageUi}
          userIsOwner={userIsSeller}
          ownerOrSeller={seller}
          ownerHandle={sellerHandle}
          curatorHandle={curatorHandle}
        />
        {userIsSeller && (
          <DownloadAndRemoveListingButtons
            showRemoveListingButton={showCancelAuctionButton}
            openRemoveListingModal={() =>
              handleActionClick(CANCEL_AUCTION_MODAL)
            }
            removingListing={cancelingAuction}
            track={token?.track}
            removingLoadingText="Canceling"
            removingDefaultText="Cancel listing"
          />
        )}

        {showAuctionStatusCard && (
          <Flex sx={{ flexDirection: "column", mt: !showActionButton ? 5 : 2 }}>
            {showPendingAuctionSplit && (
              <StyledInfoCard text={auctionPendingText} />
            )}
            {showAuctionPending && (
              <StyledInfoCard text="This record has a pending split request" />
            )}
            {userIsHighestBidder && !auctionIsOver && (
              <StyledInfoCard text="You are the highest bidder" />
            )}
            {userIsSeller && !auctionIsOver && current_bidder && (
              <StyledInfoCard text="You own this record" />
            )}
            {userIsSeller && auctionIsOver && (
              <StyledInfoCard text="Your record has been sold" />
            )}
            {userIsWinner && <StyledInfoCard text="You won this auction" />}
          </Flex>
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
      </Flex>
    </>
  );
};

export default AuctionInfo;
