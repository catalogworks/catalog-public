// Components
import { Flex, Text } from "theme-ui";
import FlickeringGreenDot from "@/components/styled/info/FlickeringGreenDot";

// Hooks
import { useEffect } from "react";
import { useAccount } from "wagmi";

// Constants
import { ACTIONS } from "@/constants/modals";

// Types
import { ModalDispatch } from "@/types/misc";

type WalletConfirmationModalInnerProps = {
  dispatch?: ModalDispatch;
};

const WalletConfirmationModalInner = ({
  dispatch,
}: WalletConfirmationModalInnerProps) => {
  const { connector } = useAccount();

  useEffect(() => {
    dispatch({
      type: ACTIONS.SET_TITLE,
      payload: { title: "Check your wallet" },
    });
  }, [dispatch]);

  return (
    <Flex sx={{ alignItems: "center" }}>
      <FlickeringGreenDot />
      <Text as="div" ml={1}>
        Confirm or sign in your{" "}
        {connector?.name === "WalletConnect" && "mobile"} wallet
      </Text>
    </Flex>
  );
};

export default WalletConfirmationModalInner;
