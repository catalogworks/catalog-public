// Components
import { Box } from "theme-ui";
import StyledActionButton from "@/components/styled/buttons/ActionButton";
import StyledMiniTrackDetail from "@/components/styled/modals/MiniTrackDetail";
import StyledHandleLink from "@/components/styled/links/HandleLink";
import StyledInfoItemRow from "@/components/styled/info/InfoItemRow";
import TransactionPending from "@/components/styled/modals/TransactionPending";
import TransactionSuccess from "@/components/styled/modals/TransactionSuccess";
import Banner from "@/components/styled/info/Banner";

// Utils
import { formatAmount, formatAmountWithSymbol } from "@/utils/bigNum";
import { getResaleRoyalty } from "@/utils/records";
import { parseUnits } from "viem";

// Actions
import { acceptOffer } from "@/actions/offers/v1Offers";

// Hooks
import { useEffect, useState } from "react";
import { useAccount, usePublicClient, useWalletClient } from "wagmi";
import { useCurrency } from "@/hooks/useCurrency";

// Constants
import {
  ACCEPT_OFFER_AMOUNT_RECEIVED,
  RESALE_ROYALTY,
  SLICE,
} from "@/constants/tooltips";
import { ACCEPTING_OFFER, ACTIONS, TX_PENDING_MSGS } from "@/constants/modals";
const txPendingMessages = [ACCEPTING_OFFER, ...TX_PENDING_MSGS];

// Types
import type { AcceptOfferModalProps } from "@/types/modals";

const AcceptOfferModal = ({
  token,
  offer,
  offererHandle,
  refetchToken,
  dispatch,
}: AcceptOfferModalProps) => {
  const { chain } = useAccount();
  const publicClient = usePublicClient();
  const { data: walletClient } = useWalletClient();
  const [awaitingSignature, setAwaitingSignature] = useState<boolean>(false);
  const [acceptingOffer, setAcceptingOffer] = useState<boolean>(false);
  const [offerAccepted, setOfferAccepted] = useState<boolean>(false);
  const [txHash, setTxHash] = useState<string>("");
  const [error, setError] = useState<Error>(null);

  const { amount, currency_address, slice } = offer;
  const { currency } = useCurrency(currency_address);
  const resaleRoyalty = getResaleRoyalty(token);
  const formattedAmount = formatAmount(amount, currency?.decimals);
  const prevOwnerSliceVal = formatAmount(token.media.prev_owner_slice);
  const prevOwnerSlice = prevOwnerSliceVal === 100 ? 0 : prevOwnerSliceVal; // this value is 100 records w/o a slice to honor
  const prevOwnerPayment = formattedAmount * prevOwnerSlice * 0.01;
  const artistPayment = formattedAmount * resaleRoyalty * 0.01;
  const amountReceived =
    token.owner === token.creator
      ? formattedAmount - prevOwnerPayment
      : formattedAmount - prevOwnerPayment - artistPayment;
  const formattedYouReceive = (
    <strong>
      {formatAmountWithSymbol(
        parseUnits(amountReceived.toString(), currency?.decimals),
        currency,
      )}
    </strong>
  );

  useEffect(() => {
    dispatch({
      type: ACTIONS.SET_TITLE,
      payload: { title: "Accept offer" },
    });
  }, []);

  useEffect(() => {
    if (acceptingOffer) {
      return dispatch({
        type: ACTIONS.SET_TITLE,
        payload: { title: "Accepting offer" },
      });
    }
    if (offerAccepted) {
      return dispatch({
        type: ACTIONS.SET_TITLE,
        payload: { title: "Offer accepted" },
      });
    }
  }, [acceptingOffer, offerAccepted, dispatch]);

  const handleAcceptOffer = async () => {
    setAwaitingSignature(true);
    try {
      await acceptOffer(
        publicClient,
        walletClient,
        chain.id,
        token.token_id,
        offer,
        {
          setAcceptingOffer,
          setAwaitingSignature,
          setTxHash,
        },
      );
      setOfferAccepted(true);
    } catch (err) {
      if (!err.message.includes("User rejected the request")) {
        setError(err);
        console.error(err);
      }
    }
    setAwaitingSignature(false);
    setAcceptingOffer(false);
    refetchToken();
  };

  if (acceptingOffer) {
    return (
      <TransactionPending
        txPendingMessages={txPendingMessages}
        txHash={txHash}
      />
    );
  }
  if (offerAccepted) {
    return (
      <TransactionSuccess
        message="Congratulations! You sold this record."
        dispatch={dispatch}
        txHash={txHash}
      />
    );
  }
  return (
    <>
      <StyledMiniTrackDetail track={token.track} />

      <Box mb={5}>
        <StyledInfoItemRow
          property="Offer amount"
          value={formatAmountWithSymbol(amount, currency)}
        />
        {!!slice && (
          <StyledInfoItemRow
            property="Slice"
            value={`${formatAmount(slice)}%`}
            tooltipType={SLICE}
          />
        )}
        <StyledInfoItemRow
          property="From"
          value={
            <StyledHandleLink handle={offererHandle} userId={offer.offerer} />
          }
        />
        <StyledInfoItemRow
          property="Resale royalty"
          value={`${resaleRoyalty}%`}
          tooltipType={RESALE_ROYALTY}
        />
        <StyledInfoItemRow
          property="You receive"
          value={formattedYouReceive}
          tooltipType={ACCEPT_OFFER_AMOUNT_RECEIVED}
          showDivider={false}
        />
      </Box>

      <StyledActionButton
        onClick={handleAcceptOffer}
        disabled={awaitingSignature}
        actionLoading={awaitingSignature}
        loadingText="Confirm in your wallet"
        defaultText="Accept offer"
      />

      {error && <Banner color="red" text={error?.message} />}
    </>
  );
};

export default AcceptOfferModal;
