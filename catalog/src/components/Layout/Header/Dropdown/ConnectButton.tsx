// Components
import { Button, Flex, Text } from "theme-ui";
import { StyledConnectButton } from "./styles";
import Spinner from "@/components/Spinner";

// Context
import { ModalContext } from "@/store";
import { useContext } from "react";

// Constants
import { CONNECT_MODAL } from "@/constants/modals";

// Types
type ConnectButtonProps = {
  loadingUser: boolean;
  isMobile?: boolean;
};

const ConnectButton = ({ loadingUser, isMobile }: ConnectButtonProps) => {
  const { openModal } = useContext(ModalContext);

  return (
    <>
      {loadingUser ? (
        <Flex
          sx={{
            justifyContent: ["center", "flex-end"],
          }}
        >
          <Spinner size={20} />
        </Flex>
      ) : !isMobile ? (
        <StyledConnectButton onClick={() => openModal(CONNECT_MODAL)}>
          <Text as="div" variant="connect" sx={{ mx: 0, fontSize: [5, 1, 1] }}>
            CONNECT
          </Text>
        </StyledConnectButton>
      ) : (
        <Button
          variant={"primary"}
          sx={{
            border: "1px solid",
            borderColor: "green",
            backgroundColor: "transparent",
            width: "calc(100% - 32px)",
            mt: 3,
            mx: "auto",
          }}
        >
          <Text
            as="div"
            onClick={() => openModal(CONNECT_MODAL)}
            sx={{
              variant: "dropdownItem",
              fontSize: 4,
              color: "green",
              mx: 0,
            }}
          >
            Connect
          </Text>
        </Button>
      )}
    </>
  );
};

export default ConnectButton;
