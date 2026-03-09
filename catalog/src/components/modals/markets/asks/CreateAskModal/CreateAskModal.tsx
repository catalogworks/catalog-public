// Components
import { Message } from "theme-ui";
import { StyledSubmitButton } from "./styles";
import StyledMiniTrackDetail from "@/components/styled/modals/MiniTrackDetail";
import FixedCurrencyInput from "@/components/styled/inputs/FixedCurrencyInput";
import TransactionPending from "@/components/styled/modals/TransactionPending";
import TransactionSuccess from "@/components/styled/modals/TransactionSuccess";
import StyledModalDescription from "@/components/styled/modals/ModalDescription";
import SquidWarning from "@/components/styled/info/SquidWarning";

// Hooks
import { type FormEvent, useEffect, useState } from "react";
import { useAwaitingSignature } from "@/hooks/useAwaitingSignature";
import { useAccount, usePublicClient, useWalletClient } from "wagmi";
import useSquidProcessorStatus from "@/hooks/useSquidProcessorStatus";

// Actions
import { createV3Ask } from "@/actions/asks/v3Asks";

// Constants
import { ACTIONS, CREATING_ASK, TX_PENDING_MSGS } from "@/constants/modals";
import { AMOUNT_IS_ZERO_ERR } from "@/constants/errors";
import { addresses } from "@catalogworks/cdk-viem";
import { ETH } from "@/constants/web3/tokens";
const messages = [CREATING_ASK, ...TX_PENDING_MSGS];

// Utils
import { isValidAmountInput } from "@/utils/forms";
import { parseEther } from "viem";

// Types
import type { CreateAskModalProps } from "@/types/modals";
type CreateAskFormData = {
  amount: string;
};

const getDescription = (tokenContract: string) => {
  let description =
    "Setting a price allows anybody to purchase your record instantly.";
  if (tokenContract !== addresses.mainnet.catalog) {
    description +=
      " Anyone will still be able to make an offer on your record.";
  }
  return description;
};

const CreateAskModal = ({
  token,
  sellerFundsRecipient,
  creatingAsk,
  setCreatingAsk,
  refetchToken,
  dispatch,
}: CreateAskModalProps) => {
  const [formData, setFormData] = useState<CreateAskFormData>({ amount: "" });
  const [askCreated, setAskCreated] = useState<boolean>(false);
  const [txHash, setTxHash] = useState<string>("");
  const [error, setError] = useState<Error>(null);
  const amountIsZero = !Number(formData.amount) && formData.amount;
  const description = getDescription(token.token_contract);

  const { chain } = useAccount();
  const publicClient = usePublicClient();
  const { data: walletClient } = useWalletClient();
  const showSquidwardWarning = useSquidProcessorStatus("zorav3");
  const { awaitingText, awaitingSignature, setAwaitingSignature } =
    useAwaitingSignature();

  useEffect(() => {
    dispatch({
      type: ACTIONS.SET_TITLE,
      payload: { title: "Set price" },
    });
  }, [dispatch]);

  useEffect(() => {
    if (creatingAsk) {
      dispatch({
        type: ACTIONS.SET_TITLE,
        payload: { title: "Setting price" },
      });
    } else if (askCreated) {
      dispatch({
        type: ACTIONS.SET_TITLE,
        payload: { title: "Price set successfully" },
      });
    }
  }, [creatingAsk, askCreated, dispatch]);

  const handleFormChange = ({ target: { value, name } }: FormChangeData) => {
    if (!isValidAmountInput(String(value))) {
      return;
    }
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const { amount } = formData;
    setError(null);
    setAwaitingSignature(true);

    const askPrice = parseEther(amount);
    try {
      await createV3Ask(
        publicClient,
        walletClient,
        chain.id,
        token.token_id,
        token.token_contract,
        askPrice,
        ETH.address,
        sellerFundsRecipient,
        {
          setCreatingAsk,
          setAskCreated,
          setTxHash,
        },
      );
      refetchToken();
    } catch (err) {
      if (!err.message.includes("User rejected the request")) {
        setError(err);
        console.error(err);
      }
    }

    setAwaitingSignature(false);
    setCreatingAsk(false);
  };

  if (creatingAsk) {
    return <TransactionPending txPendingMessages={messages} txHash={txHash} />;
  }
  if (askCreated) {
    return (
      <TransactionSuccess
        message="Your price has been set"
        dispatch={dispatch}
        txHash={txHash}
      />
    );
  }

  return (
    <>
      <StyledMiniTrackDetail track={token.track} />
      <StyledModalDescription text={description} />
      <form
        onSubmit={handleSubmit}
        autoComplete="off"
        data-testid="create-ask-form"
      >
        <FixedCurrencyInput
          label="Price"
          name="amount"
          value={formData.amount}
          invalidInput={amountIsZero}
          currencySymbol={ETH.symbol}
          errorMessage={AMOUNT_IS_ZERO_ERR.message}
          disabled={false}
          onChange={handleFormChange}
        />
        <StyledSubmitButton
          onClick={handleSubmit}
          creatingAsk={creatingAsk}
          disabled={!!amountIsZero || !formData.amount}
          awaitingSignature={awaitingSignature}
          awaitingText={awaitingText}
          styles={{ mt: 5 }}
        />
        {showSquidwardWarning && (
          <SquidWarning text="This ask may not appear right away, but it will soon." />
        )}
        {error && <Message variant="error">{error.message}</Message>}
      </form>
    </>
  );
};

export default CreateAskModal;
