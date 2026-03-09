// Components
import { Message } from "theme-ui";
import TransactionPending from "@/components/styled/modals/TransactionPending";
import TransactionSuccess from "@/components/styled/modals/TransactionSuccess";
import StyledModalDescription from "@/components/styled/modals/ModalDescription";
import StyledActionButton from "@/components/styled/buttons/ActionButton";
import SquidWarning from "@/components/styled/info/SquidWarning";

// Constants
import {
  ACTIONS,
  CANCELING_AUCTION,
  AUCTION_CANCELING_TITLE,
  AUCTION_CANCELED_TITLE,
  TX_PENDING_MSGS,
} from "@/constants/modals";
const messages = [CANCELING_AUCTION, ...TX_PENDING_MSGS];

// Hooks
import { useEffect, useState } from "react";
import { useAuctions } from "@/hooks/useAuctions";
import { useAwaitingSignature } from "@/hooks/useAwaitingSignature";
import { useAccount, usePublicClient, useWalletClient } from "wagmi";
import useSquidProcessorStatus from "@/hooks/useSquidProcessorStatus";

// Actions
import { cancelV2Auction } from "@/actions/auctions/v2Auctions";
import { cancelV3EthAuction } from "@/actions/auctions/v3EthAuction";

// Types
import type { CancelAuctionModalProps } from "@/types/modals";

const CancelAuctionModal = ({
  token,
  cancelingAuction,
  setCancelingAuction,
  refetchToken,
  dispatch,
}: CancelAuctionModalProps) => {
  const [error, setError] = useState<Error>(null);
  const [canceled, setCanceled] = useState<boolean>(false);
  const [txHash, setTxHash] = useState<string>();
  const { chain } = useAccount();
  const publicClient = usePublicClient();
  const { data: walletClient } = useWalletClient();
  const { isV3Auction } = useAuctions(token);

  const showSquidwardWarning = useSquidProcessorStatus(
    isV3Auction ? "zorav3auctions" : "zorav2",
  );
  const { awaitingText, awaitingSignature, setAwaitingSignature } =
    useAwaitingSignature();

  useEffect(() => {
    dispatch({
      type: ACTIONS.SET_TITLE,
      payload: { title: "Cancel auction" },
    });
  }, []);

  useEffect(() => {
    if (cancelingAuction) {
      dispatch({
        type: ACTIONS.SET_TITLE,
        payload: { title: AUCTION_CANCELING_TITLE },
      });
    }
    if (canceled) {
      dispatch({
        type: ACTIONS.SET_TITLE,
        payload: { title: AUCTION_CANCELED_TITLE },
      });
    }
  }, [cancelingAuction, canceled, dispatch]);

  const refetch = () => {
    refetchToken();
    setTimeout(() => {
      refetchToken();
    }, 2000);
  };

  const handleCancelAuction = async () => {
    const setters = {
      setAwaitingSig: setAwaitingSignature,
      setAwaitingTx: setCancelingAuction,
      setTxHash,
      setTxSuccess: setCanceled,
      setTxError: setError,
      refetch,
    };
    const v2AuctionId = token.currentV2Auction[0]?.auction_id;
    !v2AuctionId
      ? await cancelV3EthAuction(
          publicClient,
          walletClient,
          chain.id,
          token.token_contract,
          token.token_id,
          setters,
        )
      : await cancelV2Auction(
          publicClient,
          walletClient,
          chain.id,
          v2AuctionId,
          setters,
        );
  };

  if (cancelingAuction) {
    return <TransactionPending txPendingMessages={messages} txHash={txHash} />;
  }
  if (canceled) {
    return (
      <TransactionSuccess
        message="Your auction was successfully canceled"
        dispatch={dispatch}
        txHash={txHash}
      />
    );
  }

  return (
    <>
      <StyledModalDescription text="If you cancel this auction, the reserve price will be removed. You’ll need to send another transaction to create a new auction." />

      <StyledActionButton
        onClick={handleCancelAuction}
        disabled={awaitingSignature}
        actionLoading={awaitingSignature}
        loadingText={awaitingText}
        defaultText="Cancel auction"
        variant="remove"
        autoFocus={true}
      />

      {showSquidwardWarning && (
        <SquidWarning text="This auction may not appear to be canceled right away, but it will soon." />
      )}
      {error && <Message variant="error">{error.message}</Message>}
    </>
  );
};

export default CancelAuctionModal;
