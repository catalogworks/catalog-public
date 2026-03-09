// Components
import { Box, Image, Link, Text } from "theme-ui";
import StyledActionButton from "@/components/styled/buttons/ActionButton";
import Banner from "@/components/styled/info/Banner";

// Actions
import { setApprovalForAll } from "@/actions/approvals";

// Hooks
import { useEffect, useState } from "react";
import { useAwaitingSignature } from "@/hooks/useAwaitingSignature";

// Constants
import { CATALOG_FAQ_CONTRACT_APPROVALS } from "@/constants/links";
import { zoraAddresses } from "@catalogworks/cdk-viem";
import { ACTIONS } from "@/constants/modals";

// Types
import type { Erc721HelperModalProps } from "@/types/modals";
import type { Address } from "viem";

const Erc721Helper = ({
  publicClient,
  walletClient,
  chainId,
  actionType,
  dispatch,
  isCNFT,
  openModal,
}: Erc721HelperModalProps) => {
  const {
    awaitingText,
    awaitingSignature,
    txPending,
    setAwaitingSignature,
    setTxPending,
  } = useAwaitingSignature();

  const [error, setError] = useState<Error>();
  const txPendingText = `Approving ${isCNFT ? "" : "legacy"} Catalog records`;
  const buttonDefaultText = `Approve ${isCNFT ? "" : "legacy"} Catalog records`;
  const buttonLoadingText = awaitingSignature
    ? awaitingText
    : txPending
      ? txPendingText
      : buttonDefaultText;

  // set modal header
  useEffect(() => {
    dispatch({
      type: ACTIONS.SET_TITLE,
      payload: {
        title: `Approve ${isCNFT ? "" : "legacy"} Catalog records`,
      },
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
      const hash = (await setApprovalForAll(
        walletClient,
        chainId,
        zoraAddresses.mainnet.ERC721TransferHelper,
        true,
        isCNFT,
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
          src="/assets/icons/misc/record-icon.svg"
          alt="Record icon"
          sx={{
            minWidth: 16,
            minHeight: 16,
            userSelect: "none",
            textAlign: "center",
          }}
        />
        {isCNFT && (
          <Image
            width={30}
            height={30}
            draggable="false"
            src="/assets/icons/misc/new.svg"
            alt="New"
            sx={{
              minWidth: 16,
              minHeight: 16,
              userSelect: "none",
              textAlign: "center",
              paddingBottom: "60px",
            }}
          />
        )}
      </Box>

      <Box
        style={{
          textAlign: "center",
          marginBottom: 10,
          width: "90%",
          marginLeft: "5%",
        }}
      >
        <Text data-testid="erc721-helper-copy" sx={{ textAlign: "center" }}>
          We've moved to new smart contracts! To list{" "}
          <div
            style={{
              display: "inline",
              fontVariationSettings: `'wght' 800`,
            }}
          >
            {isCNFT ? "" : "legacy"} Catalog records
          </div>{" "}
          for the first time, you need to send a transaction so our contracts
          can interact with them.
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

export default Erc721Helper;
