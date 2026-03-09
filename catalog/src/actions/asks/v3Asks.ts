// Utils
import { AsksV11 } from "@catalogworks/cdk-viem";
import * as Sentry from "@sentry/nextjs";
import mixpanel from "mixpanel-browser";

// Constants
import { ETH } from "@/constants/web3/tokens";

// Types
import type { PublicClient, WalletClient } from "viem";

export const createV3Ask = async (
  publicClient: PublicClient,
  walletClient: WalletClient,
  chainId: number,
  tokenId: string,
  tokenContract: string,
  askPrice: bigint,
  askCurrency: string,
  sellerFundsRecipient: string,
  setters: {
    setCreatingAsk: (creatingAsk: boolean) => void;
    setAskCreated: (askCreated: boolean) => void;
    setTxHash: (hash: string) => void;
  },
) => {
  const { setCreatingAsk, setAskCreated, setTxHash } = setters;
  try {
    // @ts-ignore
    const ask = new AsksV11(walletClient, chainId);
    const { transaction: hash } = await ask.createAsk(
      tokenContract,
      BigInt(tokenId),
      askPrice,
      askCurrency,
      sellerFundsRecipient,
      0, // findersFeeBPS
    );
    mixpanel.track("set price");
    setTxHash(hash);
    setCreatingAsk(true);
    const tx = await publicClient.waitForTransactionReceipt({ hash });
    setAskCreated(true);
  } catch (e) {
    Sentry.captureException(e);
    throw e;
  }
};

export const updateV3Ask = async (
  publicClient: PublicClient,
  walletClient: WalletClient,
  chainId: number,
  tokenId: string,
  tokenContract: string,
  askPrice: bigint,
  askCurrency: string,
  setters: {
    setUpdatingAsk: (updatingAsk: boolean) => void;
    setAskUpdated: (askUpdated: boolean) => void;
    setTxHash: (hash: string) => void;
  },
) => {
  const { setUpdatingAsk, setAskUpdated, setTxHash } = setters;

  try {
    // @ts-ignore
    const ask = new AsksV11(walletClient, chainId);
    const { transaction: hash } = await ask.setAskPrice(
      tokenContract,
      BigInt(tokenId),
      askPrice,
      askCurrency,
    );
    setTxHash(hash);
    setUpdatingAsk(true);
    const tx = await publicClient.waitForTransactionReceipt({ hash });
    setAskUpdated(true);
  } catch (e) {
    Sentry.captureException(e);
    throw e;
  }
};

export const removeV3Ask = async (
  publicClient: PublicClient,
  walletClient: WalletClient,
  chainId: number,
  tokenId: string,
  tokenContract: string,
  setters: {
    setAwaitingSignature: (awaiting: boolean) => void;
    setRemovingAsk: (removing: boolean) => void;
    setAskRemoved: (removed: boolean) => void;
    setTxHash: (hash: string) => void;
  },
) => {
  try {
    const { setAwaitingSignature, setRemovingAsk, setAskRemoved, setTxHash } =
      setters;
    setAwaitingSignature(true);

    // @ts-ignore
    const ask = new AsksV11(walletClient, chainId);
    const { transaction: hash } = await ask.cancelAsk(
      tokenContract,
      BigInt(tokenId),
    );

    setTxHash(hash);
    setAwaitingSignature(false);
    setRemovingAsk(true);
    const tx = await publicClient.waitForTransactionReceipt({ hash });
    setRemovingAsk(false);
    setAskRemoved(true);
  } catch (e) {
    Sentry.captureException(e);
    throw e;
  }
};

export const fillV3Ask = async (
  publicClient: PublicClient,
  walletClient: WalletClient,
  chainId: number,
  tokenId: string,
  tokenContract: string,
  askCurrency: string,
  askAmount: bigint,
  buyer: string,
  setters: {
    setAwaitingSignature: (awaiting: boolean) => void;
    setFillingAsk: (filling: boolean) => void;
    setAskFilled: (filled: boolean) => void;
    setTxHash: (hash: string) => void;
  },
) => {
  const { setAwaitingSignature, setFillingAsk, setAskFilled, setTxHash } =
    setters;

  try {
    const isETH = askCurrency === ETH.address;
    // @ts-ignore
    const ask = new AsksV11(walletClient, chainId);
    const { transaction: hash } = await ask.fillAsk(
      tokenContract,
      BigInt(tokenId),
      askCurrency,
      askAmount,
      buyer, // finder
      isETH ? askAmount : undefined,
    );

    setTxHash(hash);
    setFillingAsk(true);
    setAwaitingSignature(false);
    const tx = await publicClient.waitForTransactionReceipt({ hash });
    setFillingAsk(false);
    setAskFilled(true);
  } catch (e) {
    Sentry.captureException(e);
    throw e;
  }
};
