import { useAccount, useSwitchChain } from "wagmi";
import { localhost, mainnet } from "viem/chains";

export const useNetworkSwitch = () => {
  const { chain } = useAccount();
  const { switchChain } = useSwitchChain();

  const handleClick = (action: () => void) => {
    try {
      const targetChain =
        process.env.NODE_ENV === "production" ? mainnet : localhost;
      if (chain.id !== targetChain.id) {
        switchChain({ chainId: targetChain.id });
      }
      action();
    } catch (e) {
      if (!e.message.includes("User rejected the request")) {
        console.error(e);
      }
    }
  };

  return { handleClick };
};
