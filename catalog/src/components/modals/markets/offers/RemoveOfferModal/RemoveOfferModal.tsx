// Components
import { Message, Text } from "theme-ui";
import TransactionPending from "@/components/styled/modals/TransactionPending";
import TransactionSuccess from "@/components/styled/modals/TransactionSuccess";
import StyledActionButton from "@/components/styled/buttons/ActionButton";
import SquidWarning from "@/components/styled/info/SquidWarning";

// Constants
import { ACTIONS, REMOVING_OFFER, TX_PENDING_MSGS } from "@/constants/modals";
const messages = [REMOVING_OFFER, ...TX_PENDING_MSGS];

// Hooks
import { useEffect, useState } from "react";
import { useAwaitingSignature } from "@/hooks/useAwaitingSignature";
import { useAccount, usePublicClient, useWalletClient } from "wagmi";
import useSquidProcessorStatus from "@/hooks/useSquidProcessorStatus";

// Actions
import { removeOffer } from "@/actions/offers/v1Offers";

// Types
import type { RemoveOfferModalProps } from "@/types/modals";

const RemoveOfferModal = ({
  token,
  removingOffer,
  setRemovingOffer,
  refetchToken,
  dispatch,
}: RemoveOfferModalProps) => {
  const [offerRemoved, setOfferRemoved] = useState<boolean>(false);
  const [txHash, setTxHash] = useState<string>("");
  const [error, setError] = useState<Error>(null);

  const { chain } = useAccount();
  const publicClient = usePublicClient();
  const { data: walletClient } = useWalletClient();
  const showSquidwardWarning = useSquidProcessorStatus("zorav1");
  const { awaitingText, awaitingSignature, setAwaitingSignature } =
    useAwaitingSignature();

  useEffect(() => {
    dispatch({
      type: ACTIONS.SET_TITLE,
      payload: { title: "Remove your offer" },
    });
  }, []);

  useEffect(() => {
    if (removingOffer) {
      dispatch({
        type: ACTIONS.SET_TITLE,
        payload: { title: "Removing offer" },
      });
    } else if (offerRemoved) {
      dispatch({
        type: ACTIONS.SET_TITLE,
        payload: { title: "Offer removed" },
      });
    }
  }, [removingOffer, offerRemoved, dispatch]);

  const handleRemoveOfferClick = async () => {
    try {
      await removeOffer(publicClient, walletClient, chain.id, token.token_id, {
        setRemovingOffer,
        setOfferRemoved,
        setAwaitingSignature,
        setTxHash,
      });
      refetchToken();
    } catch (err) {
      if (!err.message.includes("User rejected the request")) {
        setError(err);
      } // hide MM error 🦊
      setAwaitingSignature(false);
      setRemovingOffer(false);
    }
  };

  if (removingOffer) {
    return <TransactionPending txPendingMessages={messages} txHash={txHash} />;
  }
  if (offerRemoved) {
    return (
      <TransactionSuccess
        message="Your offer was successfully removed"
        dispatch={dispatch}
        txHash={txHash}
      />
    );
  }

  return (
    <>
      <Text as="div" sx={{ mb: 5 }}>
        Your offer will be removed from this record and your funds will be
        returned to your wallet.
      </Text>

      <StyledActionButton
        onClick={handleRemoveOfferClick}
        disabled={awaitingSignature}
        actionLoading={awaitingSignature}
        loadingText={awaitingText}
        defaultText="Remove offer"
        variant="remove"
        autoFocus={true}
      />

      {showSquidwardWarning && (
        <SquidWarning text="Your offer not appear to be removed right away, but it will soon." />
      )}
      {error && <Message variant="error">{error.message}</Message>}
    </>
  );
};

export default RemoveOfferModal;
