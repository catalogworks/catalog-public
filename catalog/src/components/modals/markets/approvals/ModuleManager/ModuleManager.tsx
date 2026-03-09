// Components
import { Box, Image, Link, Text } from "theme-ui";
import StyledActionButton from "@/components/styled/buttons/ActionButton";
import Banner from "@/components/styled/info/Banner";

// Constants
import {
  APPROVE_ASK_TITLE,
  APPROVE_AUCTION_TITLE,
  APPROVE_ASK_BTN,
  APPROVE_AUCTION_BTN,
  APPROVE_ASK_COPY,
  APPROVE_BUY_COPY,
  APPROVE_AUCTION_COPY,
} from "@/constants/modals";
import { CATALOG_FAQ_CONTRACT_APPROVALS } from "@/constants/links";
import { zoraAddresses } from "@catalogworks/cdk-viem";
import { ACTIONS } from "@/constants/modals";

// Hooks
import { useAwaitingSignature } from "@/hooks/useAwaitingSignature";
import { useEffect, useState } from "react";

// Actions
import { setModuleApproval } from "@/actions/approvals";

// Types
import type { ModuleManagerModalProps } from "@/types/modals";
import { ModalType } from "@/types/enums/modalType";
import type { Address } from "viem";

const ModuleManager = ({
  publicClient,
  walletClient,
  chainId,
  actionType,
  dispatch,
  openModal,
}: ModuleManagerModalProps) => {
  const {
    awaitingText,
    awaitingSignature,
    txPending,
    setAwaitingSignature,
    setTxPending,
  } = useAwaitingSignature();
  const [error, setError] = useState<Error>();
  const isAsk = [ModalType.FILL_ASK, ModalType.CREATE_ASK].includes(actionType);
  const copyText =
    actionType === ModalType.CREATE_V3_AUCTION
      ? APPROVE_AUCTION_COPY
      : actionType === ModalType.CREATE_ASK
        ? APPROVE_ASK_COPY
        : APPROVE_BUY_COPY;

  const modalTitle = isAsk ? APPROVE_ASK_TITLE : APPROVE_AUCTION_TITLE;
  const buttonDefaultText = isAsk ? APPROVE_ASK_BTN : APPROVE_AUCTION_BTN;
  const txPendingText = `Approving ${isAsk ? "ask price" : "auction"} contract`;
  const buttonLoadingText = awaitingSignature
    ? awaitingText
    : txPending
      ? txPendingText
      : buttonDefaultText;

  const contractToApprove = isAsk
    ? zoraAddresses.mainnet.AsksV1_1
    : zoraAddresses.mainnet.ReserveAuctionCoreEth;

  // set modal header
  useEffect(() => {
    dispatch({
      type: ACTIONS.SET_TITLE,
      payload: { title: modalTitle },
    });
    dispatch({ type: ACTIONS.HIDE_BACK_BUTTON });

    return () => {
      dispatch({
        type: ACTIONS.SET_TITLE,
        payload: { title: "" },
      });
    };
  }, []);

  // trigger approval
  const handleClick = async () => {
    try {
      setAwaitingSignature(true);
      const hash = (await setModuleApproval(
        walletClient,
        chainId,
        contractToApprove,
        true,
      )) as Address;
      setAwaitingSignature(false);
      setTxPending(true);
      await publicClient.waitForTransactionReceipt({ hash });
      setTxPending(false);
      openModal(actionType);
    } catch (e) {
      if (!e.message.includes("User rejected the request")) {
        setError(e);
      }
      setAwaitingSignature(false);
      setTxPending(false);
    }
  };

  return (
    <>
      <Box sx={{ textAlign: "center" }}>
        <Image
          width={96}
          height={96}
          draggable="false"
          src="/assets/icons/nft/cash-money.svg"
          alt="Money"
          sx={{
            minWidth: 16,
            minHeight: 16,
            userSelect: "none",
            textAlign: "center",
          }}
        />
      </Box>

      <Box
        data-testid="module-manager-test"
        style={{
          textAlign: "center",
          marginBottom: 10,
          width: "80%",
          marginLeft: "10%",
        }}
      >
        <Text sx={{ textAlign: "center" }}>
          We've moved to new smart contracts! To{" "}
          <div
            style={{
              display: "inline",
              fontVariationSettings: `'wght' 800`,
            }}
          >
            {copyText}
          </div>{" "}
          for the first time, you need to send a transaction to approve our new
          contracts.
        </Text>
      </Box>

      <Box
        style={{
          textAlign: "center",
          marginBottom: 20,
          width: "80%",
          marginLeft: "10%",
        }}
      >
        <Link
          sx={{
            pl: 0,
            color: "text3",
            textDecoration: "underline",
          }}
          href={CATALOG_FAQ_CONTRACT_APPROVALS}
          target="_blank"
        >
          Read more
          <Image
            src="/assets/icons/misc/link-arrow-gray.svg"
            alt="Link arrow"
            sx={{ verticalAlign: "bottom" }}
          />
        </Link>
      </Box>

      <StyledActionButton
        onClick={() => handleClick()}
        disabled={awaitingSignature || txPending}
        actionLoading={awaitingSignature || txPending}
        loadingText={buttonLoadingText}
        defaultText={buttonDefaultText}
        autoFocus={true}
      />

      {error && (
        <Banner
          text="Something went wrong, please refresh and try again"
          color="red"
          styles={{ mt: 5, width: "100%" }}
        />
      )}
    </>
  );
};

export default ModuleManager;
