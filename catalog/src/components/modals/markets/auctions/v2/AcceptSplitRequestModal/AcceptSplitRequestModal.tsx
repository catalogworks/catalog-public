// Components
import { Box, Message } from "theme-ui";
import StyledMiniTrackDetail from "@/components/styled/modals/MiniTrackDetail";
import StyledActionButton from "@/components/styled/buttons/ActionButton";
import StyledHandleLink from "@/components/styled/links/HandleLink";
import TransactionPending from "@/components/styled/modals/TransactionPending";
import TransactionSuccess from "@/components/styled/modals/TransactionSuccess";
import StyledInfoItemRow from "@/components/styled/info/InfoItemRow";
import StyledModalDescription from "@/components/styled/modals/ModalDescription";
import SquidWarning from "@/components/styled/info/SquidWarning";

// Context
import { ModalContext } from "@/store";

// Constants
import { AUCTION_SPLIT } from "@/constants/tooltips";
import {
  ACCEPTING_SPLIT_REQUEST,
  ACTIONS,
  TX_PENDING_MSGS,
} from "@/constants/modals";

// Hooks
import { useAccount, usePublicClient, useWalletClient } from "wagmi";
import useSquidProcessorStatus from "@/hooks/useSquidProcessorStatus";
import { useAwaitingSignature } from "@/hooks/useAwaitingSignature";
import { useContext, useEffect, useState } from "react";
import { useAuctions } from "@/hooks/useAuctions";

// Actions
import { acceptV2AuctionSplitRequest } from "@/actions/auctions/v2Auctions";

// Types
import type { AcceptSplitRequestModalProps } from "@/types/modals";
import type { ModalContextType } from "@/types/store";

const AcceptSplitRequestModal = ({
  token,
  acceptingSplitRequest,
  setAcceptingSplitRequest,
  refetchToken,
  dispatch,
}: AcceptSplitRequestModalProps) => {
  const [splitRequestAccepted, setSplitRequestAccepted] =
    useState<boolean>(false);
  const [error, setError] = useState<any>(null);

  const { closeModal } = useContext<ModalContextType>(ModalContext);
  const { chain } = useAccount();
  const publicClient = usePublicClient();
  const { data: walletClient } = useWalletClient();
  const { awaitingText, awaitingSignature, setAwaitingSignature } =
    useAwaitingSignature();

  const {
    auction,
    auctionSplitPercentageUi,
    formattedReservePrice,
    sellerHandle,
  } = useAuctions(token);

  const showSquidwardWarning = useSquidProcessorStatus("zorav2");

  const modalDescription = (
    <>
      <StyledHandleLink
        handle={sellerHandle}
        userId={auction?.seller.toLowerCase()}
      />{" "}
      sent you a split request. If you accept the request you'll receive{" "}
      {auctionSplitPercentageUi} of this sale and the record will be displayed
      on your profile.
    </>
  );

  useEffect(() => {
    dispatch({
      type: ACTIONS.SET_TITLE,
      payload: { title: "Accept auction split request" },
    });
  }, []);

  useEffect(() => {
    if (acceptingSplitRequest) {
      return dispatch({
        type: ACTIONS.SET_TITLE,
        payload: { title: "Accepting auction split request" },
      });
    }
    if (splitRequestAccepted) {
      dispatch({
        type: ACTIONS.SET_TITLE,
        payload: { title: "Auction split request accepted" },
      });
    }
  }, [acceptingSplitRequest, splitRequestAccepted, dispatch]);

  const handleAcceptSplit = async () => {
    setError(null);
    try {
      await acceptV2AuctionSplitRequest(
        publicClient,
        walletClient,
        // @ts-ignore
        auction.auction_id,
        chain.id,
        {
          setAwaitingSignature,
          setAcceptingSplitRequest,
          setSplitRequestAccepted,
        },
      );
      refetchToken();
      setTimeout(() => {
        refetchToken();
      }, 2000);
      closeModal();
    } catch (err) {
      if (!err.message.includes("User rejected the request")) {
        console.error(err);
        setError(err);
      }
    }
    setAcceptingSplitRequest(false);
    setAwaitingSignature(false);
  };

  if (acceptingSplitRequest) {
    // Conditionally set the first message
    const firstMessage = ACCEPTING_SPLIT_REQUEST; // TODO --> + tokenOwnerDisplayName ?? concatAddr(auction.tokenOwner)
    const messages = [firstMessage, ...TX_PENDING_MSGS];

    return <TransactionPending txPendingMessages={messages} />;
  }
  if (splitRequestAccepted) {
    return (
      <TransactionSuccess
        message="You have accepted this auction split request"
        dispatch={dispatch}
      />
    );
  }

  return (
    <>
      <StyledMiniTrackDetail track={token.track} />
      <StyledModalDescription text={modalDescription} />

      <Box sx={{ my: 2 }}>
        <StyledInfoItemRow
          property="Reserve price"
          value={formattedReservePrice}
        />
        <StyledInfoItemRow
          property="Auction split"
          value={auctionSplitPercentageUi}
          tooltipType={AUCTION_SPLIT}
          showDivider={false}
        />
      </Box>

      <StyledActionButton
        onClick={handleAcceptSplit}
        disabled={awaitingSignature}
        actionLoading={awaitingSignature}
        loadingText={awaitingText}
        defaultText="Accept auction split request"
        styles={{ mt: 5 }}
      />

      {showSquidwardWarning && (
        <SquidWarning text="Your auction might not appear live right away, but it will soon." />
      )}
      {error && <Message variant="error">{error.message}</Message>}
    </>
  );
};

export default AcceptSplitRequestModal;
