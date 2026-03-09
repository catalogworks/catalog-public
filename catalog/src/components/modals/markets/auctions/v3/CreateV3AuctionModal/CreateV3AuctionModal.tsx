// Components
import { Box } from "theme-ui";
import StyledMiniTrackDetail from "@/components/styled/modals/MiniTrackDetail";
import TransactionPending from "@/components/styled/modals/TransactionPending";
import TransactionSuccess from "@/components/styled/modals/TransactionSuccess";
import StyledModalDescription from "@/components/styled/modals/ModalDescription";
import StyledActionButton from "@/components/styled/buttons/ActionButton";
import FixedCurrencyInput from "@/components/styled/inputs/FixedCurrencyInput";
import SquidWarning from "@/components/styled/info/SquidWarning";
import Banner from "@/components/styled/info/Banner";

// Hooks
import { useEffect, useState } from "react";
import { useAwaitingSignature } from "@/hooks/useAwaitingSignature";
import { useAccount, usePublicClient, useWalletClient } from "wagmi";
import useSquidProcessorStatus from "@/hooks/useSquidProcessorStatus";

// Constants
import { ACTIONS, CREATING_AUCTION, TX_PENDING_MSGS } from "@/constants/modals";
const messages = [CREATING_AUCTION, ...TX_PENDING_MSGS];

// Utils
import { isValidAmountInput } from "@/utils/forms";
import { parseEther } from "viem";

// Actions
import { createV3EthAuction } from "@/actions/auctions/v3EthAuction";

// Types
import type { CreateV3AuctionModalProps } from "@/types/modals";

export type FormChangeData = {
  target: {
    name: string;
    value: string;
  };
};

export type CreateV3AuctionFormData = {
  reservePrice: string;
};

const CreateV3AuctionModal = ({
  token,
  sellerFundsRecipient,
  creatingAuction,
  refetchToken,
  setCreatingAuction,
  dispatch,
}: CreateV3AuctionModalProps) => {
  const { chain } = useAccount();
  const publicClient = usePublicClient();
  const { data: walletClient } = useWalletClient();
  const [error, setError] = useState<any>(null);
  const [auctionCreated, setAuctionCreated] = useState<boolean>(false);
  const [txHash, setTxHash] = useState<string>();
  const [formData, setFormData] = useState<CreateV3AuctionFormData>({
    reservePrice: "",
  });

  const invalidInput = !Number(formData.reservePrice) || !formData.reservePrice;
  const showSquidwardWarning = useSquidProcessorStatus("zorav3auctions");

  const { awaitingText, awaitingSignature, setAwaitingSignature } =
    useAwaitingSignature();

  useEffect(() => {
    dispatch({
      type: ACTIONS.SET_TITLE,
      payload: { title: "Create auction" },
    });
  }, []);

  const refetch = () => {
    refetchToken();
    setTimeout(() => {
      refetchToken();
    }, 3000);
  };

  const handleFormChange = ({ target: { name, value } }: FormChangeData) => {
    if (name === "reservePrice" && isValidAmountInput(String(value))) {
      setFormData({ ...formData, reservePrice: String(value) });
    }
  };

  const createAuction = async () => {
    const { reservePrice } = formData;
    const price = parseEther(reservePrice);
    const startTime = Math.floor(new Date().getTime() / 1000);
    const setters = {
      setAwaitingTx: setCreatingAuction,
      setAwaitingSig: setAwaitingSignature,
      setTxHash,
      setTxError: setError,
      setTxSuccess: setAuctionCreated,
      refetch,
    };

    await createV3EthAuction(
      publicClient,
      walletClient,
      chain?.id,
      token.token_contract,
      token.token_id,
      price,
      sellerFundsRecipient,
      startTime,
      setters,
    );
  };

  if (creatingAuction) {
    return <TransactionPending txPendingMessages={messages} txHash={txHash} />;
  }

  if (auctionCreated) {
    return (
      <TransactionSuccess
        message="Your auction was created"
        dispatch={dispatch}
        txHash={txHash}
      />
    );
  }

  return (
    <>
      <StyledMiniTrackDetail track={token.track} />

      <form onSubmit={createAuction} autoComplete="off">
        <Box>
          <StyledModalDescription text="Once a bid is placed at or above your reserve price, a 24 hour auction will be kicked off." />
          <FixedCurrencyInput
            label="Reserve price"
            name="reservePrice"
            value={formData.reservePrice}
            invalidInput={invalidInput}
            currencySymbol="ETH"
            errorMessage="Reserve price can't be 0"
            disabled={false}
            onChange={handleFormChange}
          />
          <StyledActionButton
            onClick={createAuction}
            disabled={invalidInput}
            defaultText="Create auction"
            loadingText={awaitingText}
            actionLoading={awaitingSignature}
            styles={{ mt: 5 }}
          />
          {showSquidwardWarning && (
            <SquidWarning text="Your auction may not appear right away, but it will soon." />
          )}
          {error && (
            <Banner
              text={error.message}
              color="red"
              styles={{ mt: 5, width: "100%" }}
            />
          )}
        </Box>
      </form>
    </>
  );
};

export default CreateV3AuctionModal;
