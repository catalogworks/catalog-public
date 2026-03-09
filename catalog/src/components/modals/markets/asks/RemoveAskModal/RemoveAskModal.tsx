// Components
import { Message } from "theme-ui";
import StyledModalDescription from "@/components/styled/modals/ModalDescription";
import StyledActionButton from "@/components/styled/buttons/ActionButton";
import TransactionPending from "@/components/styled/modals/TransactionPending";
import TransactionSuccess from "@/components/styled/modals/TransactionSuccess";
import SquidWarning from "@/components/styled/info/SquidWarning";

// Constants
import { ACTIONS, REMOVING_ASK, TX_PENDING_MSGS } from "@/constants/modals";
const messages = [REMOVING_ASK, ...TX_PENDING_MSGS];

// Actions
import { removeV1Ask } from "@/actions/asks/v1Asks";
import { removeV3Ask } from "@/actions/asks/v3Asks";

// Hooks
import { useState, useEffect } from "react";
import { useAwaitingSignature } from "@/hooks/useAwaitingSignature";
import { useAccount, usePublicClient, useWalletClient } from "wagmi";
import useSquidProcessorStatus from "@/hooks/useSquidProcessorStatus";

// Utils
import { getHasActiveV3Ask } from "@/utils/asks";

// Types
import type { RemoveAskModalProps } from "@/types/modals";

const RemoveAskModal = ({
  token,
  removingAsk,
  setRemovingAsk,
  refetchToken,
  dispatch,
}: RemoveAskModalProps) => {
  const [error, setError] = useState<any>(null);
  const [askRemoved, setAskRemoved] = useState<boolean>(false);
  const [txHash, setTxHash] = useState<string>("");
  const { data: walletClient } = useWalletClient();
  const publicClient = usePublicClient();
  const { chain } = useAccount();

  const isV3Ask = getHasActiveV3Ask(token);
  const showSquidwardWarning = useSquidProcessorStatus(
    isV3Ask ? "zorav3" : "zorav1",
  );
  const { awaitingText, awaitingSignature, setAwaitingSignature } =
    useAwaitingSignature();

  useEffect(() => {
    dispatch({
      type: ACTIONS.SET_TITLE,
      payload: { title: "Remove price" },
    });
  }, []);

  useEffect(() => {
    if (removingAsk) {
      dispatch({
        type: ACTIONS.SET_TITLE,
        payload: { title: "Removing price" },
      });
    }
    if (askRemoved) {
      dispatch({
        type: ACTIONS.SET_TITLE,
        payload: { title: "Price removed" },
      });
    }
  }, [removingAsk, askRemoved, dispatch]);

  const handleRemoveAskClick = async () => {
    const setters = {
      setAwaitingSignature,
      setRemovingAsk,
      setAskRemoved,
      setTxHash,
    };
    try {
      if (isV3Ask) {
        await removeV3Ask(
          publicClient,
          walletClient,
          chain.id,
          token.token_id,
          token.token_contract,
          setters,
        );
      } else {
        await removeV1Ask(
          publicClient,
          walletClient,
          chain.id,
          token.token_id,
          setters,
        );
      }
      refetchToken();
    } catch (err) {
      if (!err.message.includes("User rejected the request")) {
        console.error(err);
        setError(err);
      }
      setRemovingAsk(false);
      setAwaitingSignature(false);
    }
  };

  if (removingAsk) {
    return <TransactionPending txPendingMessages={messages} txHash={txHash} />;
  }
  if (askRemoved) {
    return (
      <TransactionSuccess
        message="Your price was sucessfully removed"
        dispatch={dispatch}
        txHash={txHash}
      />
    );
  }

  return (
    <>
      <StyledModalDescription text="The price you've set will be removed from this record. You’ll need to send another transaction to set another price." />

      <StyledActionButton
        onClick={handleRemoveAskClick}
        disabled={awaitingSignature}
        actionLoading={awaitingSignature}
        loadingText={awaitingText}
        defaultText="Remove price"
        variant="remove"
        autoFocus={true}
      />

      {showSquidwardWarning && (
        <SquidWarning text="Your price may not appear to be removed right away, but it will soon." />
      )}
      {error && <Message variant="error">{error.message}</Message>}
    </>
  );
};

export default RemoveAskModal;
