// Components
import { Message, Text } from "theme-ui";
import StyledActionButton from "@/components/styled/buttons/ActionButton";
import StyledMiniTrackDetail from "@/components/styled/modals/MiniTrackDetail";
import FixedCurrencyInput from "@/components/styled/inputs/FixedCurrencyInput";
import TransactionPending from "@/components/styled/modals/TransactionPending";
import TransactionSuccess from "@/components/styled/modals/TransactionSuccess";
import StyledModalDescription from "@/components/styled/modals/ModalDescription";
import SquidWarning from "@/components/styled/info/SquidWarning";

// Hooks
import { type FormEvent, useEffect, useState } from "react";
import { useAccount, usePublicClient, useWalletClient } from "wagmi";
import useSquidProcessorStatus from "@/hooks/useSquidProcessorStatus";
import { useAwaitingSignature } from "@/hooks/useAwaitingSignature";
import { useCurrency } from "@/hooks/useCurrency";

// Actions
import { createV1Ask } from "@/actions/asks/v1Asks";
import { updateV3Ask } from "@/actions/asks/v3Asks";

// Constants
import {
  AMOUNT_IS_ZERO_ERR,
  MATCHING_ASK_AMOUNT_ERR,
} from "@/constants/errors";
import { ACTIONS, TX_PENDING_MSGS, UPDATING_ASK } from "@/constants/modals";
import { ETH, WETH } from "@/constants/web3/tokens";
const messages = [UPDATING_ASK, ...TX_PENDING_MSGS];

// Utils
import { getCurrentAsk, getHasActiveV3Ask } from "@/utils/asks";
import { formatAmountWithSymbol } from "@/utils/bigNum";
import { isValidAmountInput } from "@/utils/forms";
import { formatUnits, parseUnits } from "viem";

// Types
import type { UpdateAskModalProps } from "@/types/modals";

const UpdateAskModal = ({
  token,
  updatingAsk,
  setUpdatingAsk,
  refetchToken,
  dispatch,
}: UpdateAskModalProps) => {
  const [formData, setFormData] = useState({ amount: "" });
  const [askUpdated, setAskUpdated] = useState<boolean>(false);
  const [txHash, setTxHash] = useState<string>("");
  const [error, setError] = useState<any>(null);

  const isV3Ask = getHasActiveV3Ask(token);
  const currentAsk = getCurrentAsk(token);

  const currency = isV3Ask ? ETH : WETH;
  const { currency: currentAskCurrency } = useCurrency(
    currentAsk.currency_address,
  );
  const { chain } = useAccount();
  const { data: walletClient } = useWalletClient();

  const showSquidwardWarning = useSquidProcessorStatus(
    isV3Ask ? "zorav3" : "zorav1",
  );
  const { awaitingText, awaitingSignature, setAwaitingSignature } =
    useAwaitingSignature();
  const publicClient = usePublicClient();

  const currentAskAmount = Number(
    formatUnits(currentAsk.amount, currentAskCurrency?.decimals),
  );

  const amountIsZero = !Number(formData.amount) && !!formData.amount;
  const inputMatchesCurrentAsk =
    currentAsk.currency_address === currency.address &&
    currentAskAmount === Number(formData.amount);
  const invalidAmount =
    inputMatchesCurrentAsk || amountIsZero || !formData.amount;

  const inputErrorMessage = amountIsZero
    ? AMOUNT_IS_ZERO_ERR.message
    : inputMatchesCurrentAsk
      ? MATCHING_ASK_AMOUNT_ERR.message
      : null;

  useEffect(() => {
    dispatch({
      type: ACTIONS.SET_TITLE,
      payload: { title: "Update price" },
    });
  }, []);

  useEffect(() => {
    if (updatingAsk) {
      dispatch({
        type: ACTIONS.SET_TITLE,
        payload: { title: "Updating price" },
      });
    } else if (askUpdated) {
      dispatch({
        type: ACTIONS.SET_TITLE,
        payload: { title: "Price updated" },
      });
    }
  }, [updatingAsk, askUpdated, dispatch]);

  const handleFormChange = ({ target: { value, name } }: FormChangeData) => {
    if (!isValidAmountInput(String(value))) {
      return;
    }
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const { amount } = formData;
    if (!Number(amount)) {
      return setError(AMOUNT_IS_ZERO_ERR);
    }
    setError(null);
    setAwaitingSignature(true);

    const askPrice = parseUnits(amount, currency.decimals);
    const setters = { setUpdatingAsk, setAskUpdated, setTxHash };

    try {
      if (isV3Ask) {
        await updateV3Ask(
          publicClient,
          walletClient,
          chain.id,
          token.token_id,
          token.token_contract,
          askPrice,
          currency.address,
          setters,
        );
      } else {
        await createV1Ask(
          publicClient,
          walletClient,
          chain.id,
          token.token_id,
          currency.address,
          askPrice,
          setters,
        );
      }
      refetchToken();
    } catch (err) {
      if (!err.message.includes("User rejected the request")) {
        console.error(err);
        setError(err);
      }
    }
    setAwaitingSignature(false);
    setUpdatingAsk(false);
  };

  const modalDescription = (
    <>
      The current price for this record is{" "}
      <Text sx={{ fontVariationSettings: `'wght' 500` }}>
        {formatAmountWithSymbol(currentAsk.amount, currentAskCurrency)}
      </Text>
    </>
  );

  if (updatingAsk) {
    return <TransactionPending txPendingMessages={messages} txHash={txHash} />;
  }
  if (askUpdated) {
    return (
      <TransactionSuccess
        message="Your price has been updated"
        dispatch={dispatch}
        txHash={txHash}
      />
    );
  }

  return (
    <>
      <StyledMiniTrackDetail track={token.track} />
      <StyledModalDescription text={modalDescription} />
      <form
        onSubmit={handleSubmit}
        autoComplete="off"
        data-testid="update-ask-form"
      >
        <FixedCurrencyInput
          label="Price"
          name="amount"
          value={formData.amount}
          currencySymbol={currency.symbol}
          placeholder="0.0"
          invalidInput={invalidAmount && !!formData.amount}
          errorMessage={inputErrorMessage}
          disabled={false}
          autoFocus={true}
          onChange={handleFormChange}
        />
        <StyledActionButton
          onClick={handleSubmit}
          disabled={awaitingSignature || invalidAmount}
          actionLoading={awaitingSignature}
          loadingText={awaitingText}
          defaultText="Update price"
          styles={{ mt: 5 }}
        />
        {showSquidwardWarning && (
          <SquidWarning text="This price update may not appear right away, but it will soon." />
        )}
        {error && <Message variant="error">{error.message}</Message>}
      </form>
    </>
  );
};

export default UpdateAskModal;
