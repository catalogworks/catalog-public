// Utils
import { ZoraMedia } from "@catalogworks/cdk-viem";

// Types
import type { PublicClient, WalletClient } from "viem";

export const createV1Ask = async (
  publicClient: PublicClient,
  walletClient: WalletClient,
  chainId: number,
  mediaId: string,
  currencyAddress: string,
  askPrice: bigint,
  setters: any,
) => {
  const {
    setCreatingAsk,
    setUpdatingAsk,
    setAskCreated,
    setAskUpdated,
    setTxHash,
  } = setters;
  // @ts-ignore
  const zora = new ZoraMedia(walletClient, chainId);
  const ask = {
    amount: askPrice,
    currency: currencyAddress as `0x${string}`,
    sellOnShare: BigInt(0),
  };
  const { transaction: hash } = await zora.setAsk(BigInt(mediaId), ask);
  setTxHash(hash);
  setCreatingAsk ? setCreatingAsk(true) : setUpdatingAsk(true);
  await publicClient.waitForTransactionReceipt({ hash });
  setAskCreated ? setAskCreated(true) : setAskUpdated(true);
};

export const removeV1Ask = async (
  publicClient: PublicClient,
  walletClient: WalletClient,
  chainId: number,
  mediaId: string,
  setters: {
    setAwaitingSignature: (awaiting: boolean) => void;
    setRemovingAsk: (removing: boolean) => void;
    setAskRemoved: (removed: boolean) => void;
    setTxHash: (hash: string) => void;
  },
) => {
  const { setAwaitingSignature, setRemovingAsk, setAskRemoved, setTxHash } =
    setters;
  // @ts-ignore
  const zora = new ZoraMedia(walletClient, chainId);
  setAwaitingSignature(true);
  const { transaction: hash } = await zora.removeAsk(BigInt(mediaId));
  setTxHash(hash);
  setAwaitingSignature(false);
  setRemovingAsk(true);
  await publicClient.waitForTransactionReceipt({ hash });
  setRemovingAsk(false);
  setAskRemoved(true);
};
