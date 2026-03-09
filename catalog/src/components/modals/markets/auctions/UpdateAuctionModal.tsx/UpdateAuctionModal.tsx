// Components
import { Message, Text } from "theme-ui";
import StyledMiniTrackDetail from "@/components/styled/modals/MiniTrackDetail";
import FixedCurrencyInput from "@/components/styled/inputs/FixedCurrencyInput";
import StyledActionButton from "@/components/styled/buttons/ActionButton";
import TransactionPending from "@/components/styled/modals/TransactionPending";
import TransactionSuccess from "@/components/styled/modals/TransactionSuccess";
import StyledModalDescription from "@/components/styled/modals/ModalDescription";
import SquidWarning from "@/components/styled/info/SquidWarning";

// Hooks
import { useAccount, usePublicClient, useWalletClient } from "wagmi";
import useSquidProcessorStatus from "@/hooks/useSquidProcessorStatus";
import { useAwaitingSignature } from "@/hooks/useAwaitingSignature";
import { useAuctions } from "@/hooks/useAuctions";
import { useEffect, useState } from "react";

// Constants
import { ETH } from "@/constants/web3/tokens";
import { AMOUNT_IS_ZERO_ERR } from "@/constants/errors";
import { ACTIONS, TX_PENDING_MSGS, UPDATING_AUCTION } from "@/constants/modals";
const messages = [UPDATING_AUCTION, ...TX_PENDING_MSGS];

// Utils
import { formatAmount, formatAmountWithSymbol } from "@/utils/bigNum";
import { isValidAmountInput } from "@/utils/forms";
import { parseUnits } from "viem";

// Actions
import { updateV2Auction } from "@/actions/auctions/v2Auctions";
import { updateV3EthAuction } from "@/actions/auctions/v3EthAuction";

// Types
import type { UpdateAuctionModalProps } from "@/types/modals";
import type { Currency } from "@/types/web3";

type UpdateAuctionFormData = {
  currency: Currency;
  reservePrice: string;
};

const UpdateAuctionModal = ({
  token,
  updatingAuction,
  setUpdatingAuction,
  refetchToken,
  dispatch,
}: UpdateAuctionModalProps) => {
  const { chain } = useAccount();
  const publicClient = usePublicClient();
  const { data: walletClient } = useWalletClient();
  const { auction, currency, isV3Auction } = useAuctions(token);

  const [error, setError] = useState<Error>(null);
  const [txHash, setTxHash] = useState<string>();
  const [auctionUpdated, setAuctionUpdated] = useState<boolean>(false);
  const [formData, setFormData] = useState<UpdateAuctionFormData>({
    currency: currency ?? ETH,
    reservePrice: "",
  });

  const amountIsZero = !Number(formData.reservePrice) && formData.reservePrice;
  const inputMatchesOldReservePrice =
    Number(formData.reservePrice) ===
    formatAmount(auction.reserve_price, currency?.decimals);
  const invalidReservePrice =
    !!amountIsZero || inputMatchesOldReservePrice || !formData.reservePrice;
  const formattedReservePrice = formatAmountWithSymbol(
    auction.reserve_price,
    currency,
  );

  const showSquidwardWarning = useSquidProcessorStatus(
    isV3Auction ? "zorav3auctions" : "zorav2",
  );

  const { awaitingText, awaitingSignature, setAwaitingSignature } =
    useAwaitingSignature();

  useEffect(() => {
    dispatch({
      type: ACTIONS.SET_TITLE,
      payload: { title: "Update reserve price" },
    });
  }, []);

  useEffect(() => {
    if (currency) {
      setFormData({ ...formData, currency });
    }
  }, [currency, setFormData]);

  useEffect(() => {
    if (updatingAuction) {
      dispatch({
        type: ACTIONS.SET_TITLE,
        payload: { title: "Updating reserve price" },
      });
    }
    if (auctionUpdated) {
      dispatch({
        type: ACTIONS.SET_TITLE,
        payload: { title: "Reserve price updated" },
      });
    }
  }, [updatingAuction, auctionUpdated, dispatch]);

  const handleFormChange = ({ target: { value, name } }: FormChangeData) => {
    if (name === "amount" && isValidAmountInput(String(value))) {
      setFormData({ ...formData, reservePrice: value.toString() });
    }
  };

  const refetch = () => {
    refetchToken();
    setTimeout(() => {
      refetchToken();
    }, 3000);
  };

  const handleUpdateAuction = async () => {
    const setters = {
      setAwaitingSig: setAwaitingSignature,
      setAwaitingTx: setUpdatingAuction,
      setTxHash,
      setTxSuccess: setAuctionUpdated,
      setTxError: setError,
      refetch,
    };
    const newReservePrice = parseUnits(
      formData?.reservePrice,
      formData?.currency?.decimals,
    );
    isV3Auction
      ? await updateV3EthAuction(
          publicClient,
          walletClient,
          chain?.id,
          token.token_contract,
          token.token_id,
          newReservePrice,
          setters,
        )
      : updateV2Auction(
          publicClient,
          walletClient,
          chain?.id,
          // @ts-ignore
          auction.auction_id,
          newReservePrice,
          setters,
        );
  };

  const errorMessage = amountIsZero
    ? AMOUNT_IS_ZERO_ERR.message
    : inputMatchesOldReservePrice
      ? "Can't update to the same price"
      : null;
  const modalDescription = (
    <>
      The current reserve price is{" "}
      <Text sx={{ fontVariationSettings: `'wght' 500` }}>
        {formattedReservePrice}
      </Text>
    </>
  );

  if (updatingAuction) {
    return <TransactionPending txPendingMessages={messages} txHash={txHash} />;
  }
  if (auctionUpdated) {
    return (
      <TransactionSuccess
        message="Your reserve price has been updated"
        dispatch={dispatch}
        txHash={txHash}
      />
    );
  }

  return (
    <>
      <StyledMiniTrackDetail track={token.track} />
      <StyledModalDescription text={modalDescription} />
      <FixedCurrencyInput
        label="Reserve price"
        name="amount"
        value={formData.reservePrice}
        currencySymbol={currency?.symbol}
        placeholder="0.0"
        invalidInput={invalidReservePrice && !!formData.reservePrice}
        errorMessage={errorMessage}
        disabled={false}
        autoFocus={true}
        onChange={handleFormChange}
      />
      <StyledActionButton
        onClick={handleUpdateAuction}
        disabled={invalidReservePrice || awaitingSignature}
        actionLoading={awaitingSignature}
        loadingText={awaitingText}
        defaultText="Update reserve price"
        styles={{ mt: 4 }}
      />

      {showSquidwardWarning && (
        <SquidWarning text="Your new reserve price may not appear right away, but it will soon." />
      )}
      {error && <Message variant="error">{error.message}</Message>}
    </>
  );
};

export default UpdateAuctionModal;
