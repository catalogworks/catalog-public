// Components
import { Button, Image, Link, Text } from "theme-ui";
import ConnectorLogo from "./ConnectorLogo";

// Hooks
import { useContext, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useConnect } from "wagmi";
import { useRouter } from "next/router";

// Context
import { ModalContext } from "@/store";

// Constants
import { ADDRESS_NOT_FOUND } from "@/constants/errors";
import { ACTIONS } from "@/constants/modals";

// Types
import type { ModalDispatch } from "@/types/misc";
import type { Connector } from "wagmi";

type ConnectModalProps = {
  dispatch?: ModalDispatch;
};

const ConnectModal = ({ dispatch }: ConnectModalProps) => {
  const { connectors } = useConnect();
  const { login } = useAuth();
  const router = useRouter();
  const { closeModal } = useContext(ModalContext);

  const filteredConnectors = connectors?.filter((c) => c.name !== "Injected");

  const handleLogin = async (connector: Connector) => {
    try {
      await login(connector);
    } catch (err) {
      closeModal();
      console.error(err);
      if (err === "Modal closed by user") {
        console.log("ahhh yuh done it now");
      } else if (err?.type === ADDRESS_NOT_FOUND) {
        router.push("/signup");
      }
    }
  };

  useEffect(() => {
    dispatch({
      type: ACTIONS.SET_TITLE,
      payload: { title: "Connect wallet" },
    });
  }, [dispatch]);

  return (
    <>
      <Text
        mb={5}
        as="div"
        sx={{ textAlign: "center", fontVariationSettings: "'wght' 400" }}
      >
        Catalog uses wallet sign in, there are no emails or passwords required.
      </Text>

      <div>
        {filteredConnectors?.map(
          (connector) =>
            connector && (
              <Button
                onClick={() => handleLogin(connector)}
                key={connector.id}
                sx={{
                  fontVariationSettings: "'wght' 400",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  bg: "surface3",
                  px: "16px",
                  mb: "8px",
                  color: "text",
                }}
              >
                <ConnectorLogo connectorName={connector.name} />
                <Text>{connector.name}</Text>
                {/* Hidden icon to balance spacing */}
                <Image
                  src="/assets/icons/wallets/MetaMask.svg"
                  sx={{ mr: "auto", visibility: "hidden" }}
                  alt="👻"
                />
              </Button>
            ),
        )}
      </div>
      <div style={{ textAlign: "center", marginTop: "24px" }}>
        <Link
          mt={5}
          as="a"
          sx={{ fontVariationSettings: "'wght' 400" }}
          color="text3"
          href="https://rainbow.me"
          target="_blank"
        >
          I don't have a wallet
        </Link>
      </div>
    </>
  );
};

export default ConnectModal;
