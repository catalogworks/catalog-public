// Hooks
import { useState } from "react";
import { useAccount } from "wagmi";

export function useAwaitingSignature() {
  const [txPending, setTxPending] = useState<boolean>(false);
  const [awaitingSignature, setAwaitingSignature] = useState<boolean>(false);
  const { connector } = useAccount();
  const awaitingText = `Confirm in your ${
    connector?.name === "WalletConnect" ? "mobile" : ""
  } wallet`;
  return {
    awaitingText,
    awaitingSignature,
    txPending,
    setAwaitingSignature,
    setTxPending,
  };
}
