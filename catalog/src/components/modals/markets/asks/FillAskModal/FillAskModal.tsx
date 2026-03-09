// Components
import { Flex } from "theme-ui";
import Price from "./Price";
import StyledMiniTrackDetail from "@/components/styled/modals/MiniTrackDetail";
import StyledApproveErc20Button from "@/components/styled/buttons/ApproveErc20Button";
import StyledHandleLink from "@/components/styled/links/HandleLink";
import StyledBalance from "@/components/styled/modals/Balance";
import StyledInputError from "@/components/styled/inputs/InputError";
import StyledActionButton from "@/components/styled/buttons/ActionButton";
import StyledInfoItemRow from "@/components/styled/info/InfoItemRow";
import TransactionPending from "@/components/styled/modals/TransactionPending";
import TransactionSuccess from "@/components/styled/modals/TransactionSuccess";
import SquidWarning from "@/components/styled/info/SquidWarning";
import Page from "@/components/Forms/Page";
import Paginator from "@/components/Forms/Paginator";
import Banner from "@/components/styled/info/Banner";

// Context
import { UserContext } from "@/store";

// Hooks
import {
  useCallback,
  useContext,
  useEffect,
  useState,
  type FormEvent,
} from "react";
import { useAccount, usePublicClient, useWalletClient } from "wagmi";
import useSquidProcessorStatus from "@/hooks/useSquidProcessorStatus";
import { useAwaitingSignature } from "@/hooks/useAwaitingSignature";
import { useCurrency } from "@/hooks/useCurrency";

// Utils
import { hasUserApprovedErc20ForSpender } from "@/utils/web3Lite";
import { getCurrentAsk, getHasActiveV3Ask } from "@/utils/asks";
import { formatAmount } from "@/utils/bigNum";
import { formatUnits } from "viem";

// Actions
import { createOffer } from "@/actions/offers/v1Offers";
import { fillV3Ask } from "@/actions/asks/v3Asks";
import { approveErc20 } from "@/actions/approvals";

// Constants
import { BALANCE_TOO_LOW, BALANCE_TOO_LOW_ERR } from "@/constants/errors";
import { ACTIONS, PURCHASING_ASK, TX_PENDING_MSGS } from "@/constants/modals";
import { zoraAddresses } from "@catalogworks/cdk-viem";
import { ETH } from "@/constants/web3/tokens";
const messages = [PURCHASING_ASK, ...TX_PENDING_MSGS];

// Types
import type { FillAskModalProps } from "@/types/modals";
import type { UserContextType } from "@/types/store";

const FillAskModal = ({
  token,
  sellerHandle,
  fillingAsk,
  refetchToken,
  setFillingAsk,
  closeModal,
  dispatch,
  modalState,
}: FillAskModalProps) => {
  const [approvedErc20, setApprovedErc20] = useState<boolean>(null);
  const [approvingErc20, setApprovingErc20] = useState<boolean>(false);
  const [askFilled, setAskFilled] = useState<boolean>(false);
  const [txHash, setTxHash] = useState<string>(null);
  const [error, setError] = useState<any>(null);

  const [{ user }] = useContext<UserContextType>(UserContext);
  const { data: walletClient } = useWalletClient();
  const publicClient = usePublicClient();
  const { address, chain } = useAccount();

  const isV3Ask = getHasActiveV3Ask(token);
  const ask = getCurrentAsk(token);
  const { amount, currency_address, seller } = ask || {};
  const { currency, balance, formattedBalance } = useCurrency(currency_address);
  const formattedAskAmount = ask
    ? formatAmount(amount, currency?.decimals)
    : null;

  const amountDecimal = ask
    ? Number(formatUnits(amount, currency?.decimals))
    : null;

  const showSquidwardWarning = useSquidProcessorStatus(
    isV3Ask ? "zorav3" : "zorav1",
  );
  const { awaitingText, awaitingSignature, setAwaitingSignature } =
    useAwaitingSignature();

  const erc20Spender = isV3Ask
    ? zoraAddresses.mainnet.ERC20TransferHelper
    : zoraAddresses.mainnet.Market;

  const formattedSeller = seller ? (
    <StyledHandleLink handle={sellerHandle} userId={seller} />
  ) : (
    "⏳"
  );

  const checkApprovedErc20 = useCallback(async () => {
    if (currency?.address === ETH.address) {
      return setApprovedErc20(true); // ETH doesn't need to be approved
    }
    try {
      const approved = await hasUserApprovedErc20ForSpender(
        address,
        erc20Spender,
        currency?.address,
        amount,
        publicClient,
      );
      setApprovedErc20(approved);
    } catch (e) {
      console.error(e);
      setError(e);
    }
  }, [currency, amount, address, erc20Spender, publicClient]);

  useEffect(() => {
    if (currency) {
      checkApprovedErc20();
    }
  }, [currency, checkApprovedErc20]);

  // set token balances
  useEffect(() => {
    balance && Number(balance?.formatted) < amountDecimal
      ? setError(BALANCE_TOO_LOW_ERR)
      : setError(null);
  }, [amountDecimal, balance, balance?.formatted]);

  useEffect(() => {
    let title: string;
    if (fillingAsk) {
      dispatch({ type: ACTIONS.HIDE_BACK_BUTTON });
      title = "Purchasing record";
    } else if (askFilled) {
      title = "Purchase successful";
    }
    dispatch({
      type: ACTIONS.SET_TITLE,
      payload: { title },
    });
  }, [fillingAsk, askFilled, dispatch]);

  useEffect(() => {
    if (modalState.pageIndex === 0) {
      dispatch({ type: ACTIONS.HIDE_BACK_BUTTON });
      dispatch({
        type: ACTIONS.SET_TITLE,
        payload: { title: "Purchase record" },
      });
    }
    if (modalState.pageIndex === 1) {
      dispatch({ type: ACTIONS.SHOW_BACK_BUTTON });
      dispatch({
        type: ACTIONS.SET_TITLE,
        payload: { title: "Confirm purchase" },
      });
    }
  }, [modalState.pageIndex, dispatch]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    approvedErc20 ? purchaseRecord() : approveErc20ForV3Asks();
  };

  const approveErc20ForV3Asks = async () => {
    setApprovingErc20(true);
    try {
      const hash = await approveErc20(
        publicClient,
        walletClient,
        erc20Spender,
        currency.address,
      );
      await publicClient.waitForTransactionReceipt({ hash });
      setApprovedErc20(true);
    } catch (e) {
      if (!e.message.includes("User rejected the request")) {
        setError(e);
      }
    }
    setApprovingErc20(false);
  };

  const purchaseRecord = async () => {
    setError(null);
    setAwaitingSignature(true);
    const setters = {
      setAwaitingSignature,
      setFillingAsk,
      setAskFilled,
      setTxHash,
    };
    try {
      if (isV3Ask) {
        await fillV3Ask(
          publicClient,
          walletClient,
          chain.id,
          token.token_id,
          token.token_contract,
          currency.address,
          amount,
          user.id,
          setters,
        );
      } else {
        await createOffer(
          publicClient,
          walletClient,
          chain.id,
          token.token_id,
          amountDecimal,
          0, // slice
          currency,
          user.id,
          setters,
        );
      }
      refetchToken();
      if (closeModal) {
        closeModal();
      }
    } catch (err) {
      setFillingAsk(false);
      setAwaitingSignature(false);
      if (!err.message.includes("User rejected the request")) {
        console.error(err);
        return setError(err);
      }
    }
  };

  if (fillingAsk) {
    return <TransactionPending txPendingMessages={messages} txHash={txHash} />;
  }
  if (askFilled) {
    return (
      <TransactionSuccess
        message="Congratulations! This record has been added to your collection."
        dispatch={dispatch}
        txHash={txHash}
      />
    );
  }

  return (
    <>
      <StyledMiniTrackDetail track={token.track} />

      <form onSubmit={handleSubmit}>
        <Paginator pageIndex={modalState.pageIndex}>
          <Page>
            <Flex sx={{ flexDirection: "column" }}>
              <Price
                amount={formattedAskAmount}
                currencySymbol={currency?.symbol}
              />
              {error?.type === BALANCE_TOO_LOW && (
                <StyledInputError
                  text={`You don't have enough ${currency?.symbol}`}
                />
              )}
              <StyledBalance formattedBalance={formattedBalance} />
            </Flex>
            <StyledActionButton
              disabled={error?.type === BALANCE_TOO_LOW}
              autoFocus={true}
              onClick={(e) => {
                e.preventDefault();
                dispatch({ type: ACTIONS.INCREMENT });
              }}
              defaultText="Continue"
              styles={{ mt: 5 }}
            />
          </Page>

          <Page>
            <StyledInfoItemRow
              property="Price"
              value={`${amountDecimal?.toLocaleString()} ${currency?.symbol}`}
            />
            <StyledInfoItemRow
              property="Resale royalty"
              value={`${token.track.artist_fee}%`} // TODO — use onchain value
            />
            <StyledInfoItemRow
              property="Current owner"
              value={formattedSeller}
              showDivider={false}
              styles={{ mb: 5 }}
            />

            {!approvedErc20 && (
              <StyledApproveErc20Button
                onClick={handleSubmit}
                disabled={approvingErc20 || !balance}
                actionLoading={approvingErc20}
                currencySymbol={currency?.symbol}
                autoFocus={true}
              />
            )}

            {approvedErc20 && !askFilled && (
              <StyledActionButton
                onClick={handleSubmit}
                disabled={awaitingSignature || error}
                actionLoading={awaitingSignature}
                loadingText={awaitingText}
                defaultText="Purchase"
                autoFocus={true}
              />
            )}
          </Page>
        </Paginator>

        {showSquidwardWarning && (
          <SquidWarning text="Your purchase may not appear right away, but it will soon." />
        )}

        {error && error.type !== BALANCE_TOO_LOW && (
          <Banner
            text={error.message}
            color="red"
            styles={{ mt: 5, width: "100%" }}
          />
        )}
      </form>
    </>
  );
};

export default FillAskModal;
