// Components
import { Message } from "theme-ui";
import StyledMiniTrackDetail from "@/components/styled/modals/MiniTrackDetail";
import Paginator from "@/components/Forms/Paginator";
import TransactionPending from "@/components/styled/modals/TransactionPending";
import TransactionSuccess from "@/components/styled/modals/TransactionSuccess";
import SquidWarning from "@/components/styled/info/SquidWarning";
import InputOfferAmount from "./InputOfferAmount";
import InputSlice from "./InputSlice";
import ReviewOffer from "./ReviewOffer";

// Hooks
import { useAccount, usePublicClient, useWalletClient } from "wagmi";
import useSquidProcessorStatus from "@/hooks/useSquidProcessorStatus";
import { type FormEvent, useCallback, useEffect, useState } from "react";
import { useCurrency } from "@/hooks/useCurrency";

// Utils
import { isValidAmountInput, isValidPercentageInput } from "@/utils/forms";
import { hasUserApprovedErc20ForSpender } from "@/utils/web3Lite";
import { getUsersActiveOffer, isOfferInvalid } from "@/utils/offers";
import { getResaleRoyalty } from "@/utils/records";
import { parseUnits } from "viem";

// Actions
import { createOffer } from "@/actions/offers/v1Offers";
import { approveErc20 } from "@/actions/approvals";

// Constants
import { zoraAddresses } from "@catalogworks/cdk-viem";
import { WETH } from "@/constants/web3/tokens";
import {
  ACTIONS,
  CREATE_OFFER,
  CREATING_OFFER,
  OFFER_MODAL_TITLES,
  TX_PENDING_MSGS,
  UPDATE_OFFER,
  UPDATING_OFFER,
} from "@/constants/modals";

// Types
import type { CreateOfferModalProps } from "@/types/modals";

export type CreateOfferFormData = {
  amount: string;
  slice: string;
};

const CreateOfferModal = ({
  token,
  ownerHandle,
  creatingOffer,
  setCreatingOffer,
  refetchToken,
  modalState,
  dispatch,
}: CreateOfferModalProps) => {
  const [invalidOffer, setInvalidOffer] = useState<any>(null);
  const [approvedErc20, setApprovedErc20] = useState(null);
  const [approvingErc20, setApprovingErc20] = useState<boolean>(false);
  const [awaitingSignature, setAwaitingSignature] = useState<boolean>(false);
  const [offerCreated, setOfferCreated] = useState<boolean>(false);
  const [txHash, setTxHash] = useState<string>("");
  const [error, setError] = useState<any>(null);
  const resaleRoyalty = getResaleRoyalty(token);
  const maxSlice = 100 - resaleRoyalty;

  const { address: userId, connector, chain } = useAccount();
  const publicClient = usePublicClient();
  const { data: walletClient } = useWalletClient();
  const { balance, formattedBalance } = useCurrency(WETH.address);
  const [formData, setFormData] = useState<CreateOfferFormData>({
    amount: "",
    slice: "0",
  });

  const activeOffer = getUsersActiveOffer(token, userId);
  const modalTitles = [
    activeOffer ? UPDATE_OFFER : CREATE_OFFER,
    ...OFFER_MODAL_TITLES,
  ];
  const txPendingMessages = [
    activeOffer ? UPDATING_OFFER : CREATING_OFFER,
    ...TX_PENDING_MSGS,
  ];
  const [txSuccessMessage] = useState<string>(
    activeOffer ? "Your offer was updated" : "Your offer was sent",
  );

  const showSquidwardWarning = useSquidProcessorStatus("zorav1");

  const checkApprovedErc20 = useCallback(async () => {
    const { amount } = formData;
    const formattedAmount = Number([".", ""].includes(amount) ? "0" : amount);
    const approved = await hasUserApprovedErc20ForSpender(
      userId,
      zoraAddresses.mainnet.Market,
      WETH.address,
      parseUnits(String(formattedAmount), WETH.decimals),
      publicClient,
    );
    setApprovedErc20(approved);
  }, [userId, formData, publicClient]);

  useEffect(() => {
    checkApprovedErc20(); // TODO — only check when amount or balance changes
    const amount = Number(formData.amount);
    const slice = Number(formData.slice);
    const offerIsInvalid = isOfferInvalid(
      Number(balance?.formatted),
      { amount, slice },
      resaleRoyalty,
    );
    setInvalidOffer(offerIsInvalid);
  }, [balance, formData, resaleRoyalty, checkApprovedErc20]);

  useEffect(() => {
    if (!offerCreated) {
      const title = modalTitles[modalState.pageIndex];
      dispatch({
        type: ACTIONS.SET_TITLE,
        payload: { title },
      });
      if (modalState.pageIndex === 0) {
        dispatch({ type: ACTIONS.HIDE_BACK_BUTTON });
      }
      if (!modalState.backButton && modalState.pageIndex !== 0) {
        dispatch({ type: ACTIONS.SHOW_BACK_BUTTON });
      }
    }
  }, [modalState.pageIndex]);

  useEffect(() => {
    // update modal title on TX events
    if (creatingOffer) {
      dispatch({ type: ACTIONS.HIDE_BACK_BUTTON });
      const title = activeOffer ? "Updating offer" : "Sending offer";
      return dispatch({
        type: ACTIONS.SET_TITLE,
        payload: { title },
      });
    }
    if (offerCreated) {
      const title =
        txSuccessMessage === "Your offer was updated"
          ? "Offer updated"
          : "Offer sent";
      dispatch({
        type: ACTIONS.SET_TITLE,
        payload: { title },
      });
    }
  }, [creatingOffer, offerCreated, txSuccessMessage, activeOffer, dispatch]);

  const handleFormChange = ({ target: { value, name } }: FormChangeData) => {
    if (
      (name === "slice" && isValidPercentageInput(String(value))) ||
      (name === "amount" && isValidAmountInput(String(value)))
    ) {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (modalState.pageIndex !== modalTitles.length - 1) {
      return;
    }

    // Not the best fix--- issue is that page 1 has type submit so along with increment it also handleSubmits, if the form data is all filled the submit goes through
    approvedErc20 ? placeOffer() : approveErc20ForV1Offers();
  };

  const approveErc20ForV1Offers = async () => {
    setApprovingErc20(true);
    setError(null);
    try {
      const hash = await approveErc20(
        publicClient,
        walletClient,
        zoraAddresses.mainnet.Market,
        WETH.address,
      );
      await publicClient.waitForTransactionReceipt({ hash });
      setApprovedErc20(true);
    } catch (err) {
      if (!err.message.includes("User rejected the request")) {
        setError(err);
        console.error(err);
      }
    }

    setApprovingErc20(false);
  };

  const placeOffer = async () => {
    const amount = formData.amount === "" ? 0 : Number(formData.amount);
    const slice = !formData.slice ? 0 : Number(formData.slice);
    const setters = {
      setAwaitingSignature,
      setCreatingOffer,
      setOfferCreated,
      setTxHash,
    };
    setError(null);
    setAwaitingSignature(true);
    try {
      await createOffer(
        publicClient,
        walletClient,
        chain.id,
        token.token_id,
        amount,
        slice,
        WETH,
        userId,
        setters,
      );
      refetchToken();
    } catch (err) {
      setCreatingOffer(false);
      setAwaitingSignature(false);
      if (!err.message.includes("User rejected the request")) {
        setError(err);
        console.error(err);
      }
    }
  };

  const handleContinueClick = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (modalState.pageIndex === 1 && !formData.slice) {
      setFormData({ ...formData, slice: "0" });
    }
    dispatch({ type: ACTIONS.INCREMENT });
  };

  if (creatingOffer) {
    return (
      <TransactionPending
        txPendingMessages={txPendingMessages}
        txHash={txHash}
      />
    );
  }
  if (offerCreated) {
    return (
      <TransactionSuccess
        message={txSuccessMessage}
        dispatch={dispatch}
        txHash={txHash}
      />
    );
  }
  return (
    <>
      <StyledMiniTrackDetail track={token.track} />

      <form onSubmit={handleSubmit} autoComplete="off">
        <Paginator pageIndex={modalState.pageIndex}>
          <InputOfferAmount
            formData={formData}
            invalidOffer={invalidOffer}
            activeOffer={activeOffer}
            formattedBalance={formattedBalance}
            handleFormChange={handleFormChange}
            handleContinueClick={handleContinueClick}
          />

          <InputSlice
            formData={formData}
            resaleRoyalty={resaleRoyalty}
            maxSlice={maxSlice}
            invalidOffer={invalidOffer}
            handleFormChange={handleFormChange}
            handleContinueClick={handleContinueClick}
          />

          <ReviewOffer
            owner={token.owner}
            formData={formData}
            invalidOffer={invalidOffer}
            userHasActiveOffer={!!activeOffer}
            walletConnect={connector?.name === "WalletConnect"}
            approvingErc20={approvingErc20}
            approvedErc20={approvedErc20}
            awaitingSignature={awaitingSignature}
            handleSubmit={handleSubmit}
            ownerHandle={ownerHandle}
          />
        </Paginator>

        {showSquidwardWarning && (
          <SquidWarning text="Your offer not appear right away, but it will soon." />
        )}
        {error && <Message variant="error">{error.message}</Message>}
      </form>
    </>
  );
};

export default CreateOfferModal;
