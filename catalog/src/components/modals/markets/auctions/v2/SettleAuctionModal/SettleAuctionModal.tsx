// Components
import { Box, Message } from "theme-ui";
import TransactionPending from "@/components/styled/modals/TransactionPending";
import TransactionSuccess from "@/components/styled/modals/TransactionSuccess";
import StyledMiniTrackDetail from "@/components/styled/modals/MiniTrackDetail";
import StyledActionButton from "@/components/styled/buttons/ActionButton";
import StyledHandleLink from "@/components/styled/links/HandleLink";
import StyledInfoItemRow from "@/components/styled/info/InfoItemRow";
import StyledModalDescription from "@/components/styled/modals/ModalDescription";
import SquidWarning from "@/components/styled/info/SquidWarning";
import AuctionSplitInfo from "./AuctionSplitInfo";

// Hooks
import { useEffect, useState } from "react";
import { useAuctions } from "@/hooks/useAuctions";
import { useAwaitingSignature } from "@/hooks/useAwaitingSignature";
import { useAccount, usePublicClient, useWalletClient } from "wagmi";
import useSquidProcessorStatus from "@/hooks/useSquidProcessorStatus";
import { useCurrency } from "@/hooks/useCurrency";

// Utils
import { formatAmountWithSymbol } from "@/utils/bigNum";

// Constants
import { ACTIONS, SETTLING_AUCTION, TX_PENDING_MSGS } from "@/constants/modals";
const messages = [SETTLING_AUCTION, ...TX_PENDING_MSGS];

// Actions
import { settleV2Auction } from "@/actions/auctions/v2Auctions";
import { settleV3EthAuction } from "@/actions/auctions/v3EthAuction";

// Types
import type { SettleAuctionModalProps } from "@/types/modals";
import type { Squidward_V2_Auction } from "@/types/__generated__/hasura/types";

const SettleAuctionModal = ({
  token,
  settlingAuction,
  setSettlingAuction,
  getHandle,
  refetchToken,
  dispatch,
  modalState,
}: SettleAuctionModalProps) => {
  const { chain } = useAccount();
  const publicClient = usePublicClient();
  const { data: walletClient } = useWalletClient();
  const [auctionSettled, setAuctionSettled] = useState<boolean>(false);
  const [error, setError] = useState<Error>(null);
  const [txHash, setTxHash] = useState<string>();
  const { auction, curatorHandle, isV3Auction, winner } = useAuctions(token);
  // @ts-ignore
  const { auction_id, curator } = auction || {};
  const { currency_address, current_bid_amount, seller } = auction || {};
  const v2AuctionHasSplit = !isV3Auction && curator !== seller;
  const { currency } = useCurrency(currency_address);
  const formattedWinningBid = formatAmountWithSymbol(
    current_bid_amount,
    currency,
  );

  const showSquidwardWarning = useSquidProcessorStatus(
    isV3Auction ? "zorav3auctions" : "zorav2",
  );

  const { awaitingText, awaitingSignature, setAwaitingSignature } =
    useAwaitingSignature();

  useEffect(() => {
    modalState.pageIndex === 0
      ? dispatch({ type: ACTIONS.HIDE_BACK_BUTTON })
      : dispatch({ type: ACTIONS.SHOW_BACK_BUTTON });
  }, [modalState.pageIndex, dispatch]);

  // Update modal title
  useEffect(() => {
    if (settlingAuction) {
      dispatch({
        type: ACTIONS.SET_TITLE,
        payload: { title: "Settling auction" },
      });
    } else if (auctionSettled) {
      dispatch({
        type: ACTIONS.SET_TITLE,
        payload: { title: "Auction settled" },
      });
    } else {
      dispatch({
        type: ACTIONS.SET_TITLE,
        payload: { title: "Settle auction" },
      });
    }
  }, [settlingAuction, auctionSettled, dispatch]);

  const refetch = () => {
    refetchToken();
    setTimeout(() => refetchToken(), 3000);
  };

  const handleSettleAuction = async () => {
    const setters = {
      setAwaitingSig: setAwaitingSignature,
      setAwaitingTx: setSettlingAuction,
      setTxHash,
      setTxError: setError,
      setTxSuccess: setAuctionSettled,
      refetch,
    };
    isV3Auction
      ? await settleV3EthAuction(
          publicClient,
          walletClient,
          chain?.id,
          token.token_contract,
          token.token_id,
          setters,
        )
      : await settleV2Auction(
          publicClient,
          walletClient,
          chain?.id,
          auction_id,
          setters,
        );
  };

  if (settlingAuction) {
    return <TransactionPending txPendingMessages={messages} txHash={txHash} />;
  }
  if (auctionSettled) {
    return (
      <TransactionSuccess
        message="The auction was successfully settled"
        dispatch={dispatch}
        txHash={txHash}
      />
    );
  }
  return (
    <>
      <StyledMiniTrackDetail track={token.track} />
      <StyledModalDescription text="This auction has ended. Anyone can settle it to finalize the exchange." />

      <Box mb={2}>
        <StyledInfoItemRow property="Winning bid" value={formattedWinningBid} />
        <StyledInfoItemRow
          property="Auction winner"
          value={
            <StyledHandleLink handle={getHandle(winner)} userId={winner} />
          }
          showDivider={v2AuctionHasSplit}
        />
        {v2AuctionHasSplit && (
          <AuctionSplitInfo
            auction={auction as Squidward_V2_Auction}
            curatorHandle={curatorHandle}
            token={token}
          />
        )}
      </Box>

      <StyledActionButton
        onClick={handleSettleAuction}
        disabled={awaitingSignature}
        actionLoading={awaitingSignature}
        loadingText={awaitingText}
        defaultText="Settle auction"
        autoFocus={true}
        styles={{ mt: 5 }}
      />

      {showSquidwardWarning && (
        <SquidWarning text="This auction may not appear settled right away, but it will soon." />
      )}
      {error && <Message variant="error">{error.message}</Message>}
    </>
  );
};

export default SettleAuctionModal;
