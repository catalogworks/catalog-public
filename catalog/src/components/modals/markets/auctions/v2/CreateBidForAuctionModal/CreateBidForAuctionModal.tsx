// Components
import { Message } from "theme-ui";
import StyledMiniTrackDetail from "@/components/styled/modals/MiniTrackDetail";
import StyledModalDescription from "@/components/styled/modals/ModalDescription";
import TransactionPending from "@/components/styled/modals/TransactionPending";
import TransactionSuccess from "@/components/styled/modals/TransactionSuccess";
import SquidWarning from "@/components/styled/info/SquidWarning";
import Paginator from "@/components/Forms/Paginator";
import InputBidAmount from "./InputBidAmount";
import ReviewBid from "./ReviewBid";
import AuctionEnded from "./AuctionEnded";

// Hooks
import { type FormEvent, useCallback, useEffect, useState } from "react";
import { useAccount, usePublicClient, useWalletClient } from "wagmi";
import useSquidProcessorStatus from "@/hooks/useSquidProcessorStatus";
import { useAwaitingSignature } from "@/hooks/useAwaitingSignature";
import { useAuctions } from "@/hooks/useAuctions";
import { useCurrency } from "@/hooks/useCurrency";

// Utils
import { hasUserApprovedErc20ForSpender } from "@/utils/web3Lite";
import { getMinBidAmount, isAuctionBidInvalid } from "@/utils/auctions";
import { formatAmountWithSymbol } from "@/utils/bigNum";
import { isValidAmountInput } from "@/utils/forms";

// Constants
import { ACTIONS, CREATING_BID, TX_PENDING_MSGS } from "@/constants/modals";
import { zoraAddresses } from "@catalogworks/cdk-viem";
import { MAX_UINT_256 } from "@/constants/web3/web3";
import { ETH } from "@/constants/web3/tokens";
const messages = [CREATING_BID, ...TX_PENDING_MSGS];

// Actions
import { createV3EthAuctionBid } from "@/actions/auctions/v3EthAuction";
import { placeV2AuctionBid } from "@/actions/auctions/v2Auctions";
import { approveErc20 } from "@/actions/approvals";

// Types
import type { CreateBidForAuctionModalProps } from "@/types/modals";
import { parseUnits } from "viem";

const CreateBidForAuctionModal = ({
  token,
  creatingBid,
  setBidding,
  refetchToken,
  dispatch,
  modalState,
}: CreateBidForAuctionModalProps) => {
  const { address, chain } = useAccount();
  const { data: walletClient } = useWalletClient();
  const publicClient = usePublicClient();

  const {
    auction,
    auctionEndingSoon,
    auctionIsOver,
    currency,
    isV3Auction,
    sellerHandle,
    winnerHandle,
  } = useAuctions(token);
  const { currency_address, current_bidder, current_bid_amount, seller } =
    auction;
  const { balance, formattedBalance } = useCurrency(currency_address);

  const minBidAmount = getMinBidAmount(auction, currency?.decimals);
  const [formData, setFormData] = useState({ amount: minBidAmount });
  const [invalidBid, setInvalidBid] = useState<any>(null);
  const [approvingErc20, setApprovingErc20] = useState<boolean>(false);
  const [approvedErc20, setApprovedErc20] = useState<boolean>(null);
  const [bidConfirmed, setBidConfirmed] = useState<boolean>(false);
  const [error, setError] = useState<CustomError>(null);
  const [txHash, setTxHash] = useState<string>();

  const showSquidwardWarning = useSquidProcessorStatus(
    isV3Auction ? "zorav3auctions" : "zorav2",
  );

  const { awaitingText, awaitingSignature, setAwaitingSignature } =
    useAwaitingSignature();

  const checkErc20ApprovedForV2Auction = useCallback(async () => {
    const approved = await hasUserApprovedErc20ForSpender(
      address,
      zoraAddresses.mainnet.AuctionHouse,
      currency_address,
      MAX_UINT_256,
      publicClient,
    );
    setApprovedErc20(approved);
  }, [address, currency_address, publicClient]);

  // Check bid validity
  useEffect(() => {
    const bidIsInvalid = isAuctionBidInvalid(
      Number(balance?.formatted),
      Number(formData.amount),
      minBidAmount,
    );
    setInvalidBid(bidIsInvalid);
  }, [balance, formData, minBidAmount]);

  // Check ERC20 approval
  useEffect(() => {
    if (currency_address === ETH.address) {
      setApprovedErc20(true); // ETH doesn't need to be approved
    } else if (!approvedErc20) {
      checkErc20ApprovedForV2Auction();
    }
  }, [approvedErc20, currency_address, checkErc20ApprovedForV2Auction]);

  // Auction timer expires
  useEffect(() => {
    if (auctionIsOver) {
      dispatch({ type: ACTIONS.HIDE_BACK_BUTTON });
      dispatch({
        type: ACTIONS.SET_TITLE,
        payload: { title: "Auction ended" },
      });
    }
  }, [auctionIsOver, dispatch]);

  // Pagination (pre-bid)
  useEffect(() => {
    if (modalState.pageIndex === 0) {
      dispatch({ type: ACTIONS.HIDE_BACK_BUTTON });
      dispatch({
        type: ACTIONS.SET_TITLE,
        payload: { title: "Place bid" },
      });
    } else if (!bidConfirmed) {
      dispatch({
        type: ACTIONS.SET_TITLE,
        payload: { title: "Review your bid" },
      });
    }
  }, [modalState.pageIndex, bidConfirmed, dispatch]);

  // Pagination (post-bid)
  useEffect(() => {
    if (creatingBid) {
      dispatch({ type: ACTIONS.HIDE_BACK_BUTTON });
      dispatch({
        type: ACTIONS.SET_TITLE,
        payload: { title: "Placing bid" },
      });
    } else if (bidConfirmed) {
      dispatch({
        type: ACTIONS.SET_TITLE,
        payload: { title: "Bid placed" },
      });
    }
  }, [creatingBid, bidConfirmed, dispatch]);

  const handleFormChange = ({ target: { value } }: FormChangeData) => {
    if (isValidAmountInput(String(value))) {
      setFormData({ ...formData, amount: value as number });
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    approvedErc20 ? createBid() : approveErc20ForAuction();
  };

  const approveErc20ForAuction = async () => {
    setApprovingErc20(true);
    setError(null);

    try {
      const spender = isV3Auction
        ? zoraAddresses.mainnet.ReserveAuctionCoreEth
        : zoraAddresses.mainnet.AuctionHouse;
      await approveErc20(publicClient, walletClient, spender, currency_address);
      setApprovedErc20(true);
    } catch (err) {
      if (!err.message.includes("User rejected the request")) {
        setError(err);
      }
    }

    setApprovingErc20(false);
  };

  const refetch = () => {
    refetchToken();
    setTimeout(() => {
      refetchToken();
    }, 3000);
  };

  const createBid = async () => {
    const amount = !formData.amount ? 0 : formData.amount;
    const amountBigInt = parseUnits(amount.toString(), currency.decimals);
    const invalid = isAuctionBidInvalid(
      Number(balance?.formatted),
      amount,
      minBidAmount,
    );
    if (invalid) {
      return setInvalidBid(invalid);
    }

    const setters = {
      setAwaitingTx: setBidding,
      setTxSuccess: setBidConfirmed,
      setTxHash,
      setAwaitingSig: setAwaitingSignature,
      setTxError: setError,
      refetch,
    };

    isV3Auction
      ? await createV3EthAuctionBid(
          publicClient,
          walletClient,
          chain?.id,
          token.token_contract,
          token.token_id,
          amountBigInt,
          setters,
        )
      : await placeV2AuctionBid(
          publicClient,
          walletClient,
          chain?.id,
          // @ts-ignore
          auction.auction_id,
          amountBigInt,
          setters,
        );
  };

  const handleContinue = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    dispatch({ type: ACTIONS.INCREMENT });
    dispatch({ type: ACTIONS.SHOW_BACK_BUTTON });
  };

  if (creatingBid) {
    return <TransactionPending txPendingMessages={messages} txHash={txHash} />;
  }
  if (bidConfirmed) {
    return (
      <TransactionSuccess
        message="Your bid was placed successfully!"
        dispatch={dispatch}
        txHash={txHash}
      />
    );
  }
  if (auctionIsOver) {
    const formattedWinningBid = formatAmountWithSymbol(
      current_bid_amount,
      currency,
    );
    return (
      <AuctionEnded
        track={token.track}
        winner={current_bidder}
        winnerHandle={winnerHandle}
        formattedWinningBid={formattedWinningBid}
        dispatch={dispatch}
      />
    );
  }

  return (
    <>
      <StyledMiniTrackDetail track={token.track} />
      {auctionEndingSoon && (
        <StyledModalDescription text="Your bid will reset the timer to 15 minutes and cannot be withdrawn once placed" />
      )}

      <form onSubmit={handleSubmit} autoComplete="off">
        <Paginator pageIndex={modalState.pageIndex}>
          <InputBidAmount
            formData={formData}
            invalidBid={invalidBid}
            minBidAmount={minBidAmount}
            currencySymbol={currency?.symbol}
            formattedBalance={formattedBalance}
            awaitingSignature={awaitingSignature}
            handleFormChange={handleFormChange}
            handleContinue={handleContinue}
          />
          <ReviewBid
            track={token.track}
            seller={seller}
            sellerHandle={sellerHandle}
            formData={formData}
            currencySymbol={currency?.symbol}
            invalidBid={invalidBid}
            approvedErc20={approvedErc20}
            awaitingSignatureText={awaitingText}
            awaitingSignature={awaitingSignature}
            approvingErc20={approvingErc20}
            handleSubmit={handleSubmit}
          />
        </Paginator>

        {showSquidwardWarning && (
          <SquidWarning text="Your bid might not appear right away, but it will soon." />
        )}

        {error && <Message variant="error">{error.message}</Message>}
      </form>
    </>
  );
};

export default CreateBidForAuctionModal;
