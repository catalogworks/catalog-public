// Utils
import * as Sentry from "@sentry/nextjs";
import { ReserveAuctionETH } from "@catalogworks/cdk-viem";

// Types
import type { PublicClient, WalletClient } from "viem";
import type { Setters } from "@/types/setters";

export const cancelV3EthAuction = async (
  publicClient: PublicClient,
  walletClient: WalletClient,
  chainId: number,
  tokenContract: string,
  tokenId: string,
  setters: Setters,
) => {
  const {
    setAwaitingSig,
    setAwaitingTx,
    setTxHash,
    setTxSuccess,
    setTxError,
    refetch,
  } = setters;

  try {
    // @ts-ignore
    const auction = new ReserveAuctionETH(walletClient, chainId);
    setAwaitingSig(true);
    const { transaction: hash } = await auction.cancelAuction(
      tokenContract,
      BigInt(tokenId),
    );
    setTxHash(hash);
    setAwaitingSig(false);
    setAwaitingTx(true);
    await publicClient.waitForTransactionReceipt({ hash });
    setTxSuccess(true);
    setAwaitingTx(false);
    refetch();
  } catch (e) {
    if (!e.message.includes("User rejected the request")) {
      console.error(e);
      Sentry.captureException(e);
      setTxError(e);
    }
    setAwaitingSig(false);
    setAwaitingTx(false);
  }
};

export const updateV3EthAuction = async (
  publicClient: PublicClient,
  walletClient: WalletClient,
  chainId: number,
  tokenContract: string,
  tokenId: string,
  reservePrice: bigint,
  setters: Setters,
) => {
  const {
    setAwaitingSig,
    setAwaitingTx,
    setTxHash,
    setTxSuccess,
    setTxError,
    refetch,
  } = setters;

  try {
    // @ts-ignore
    const auction = new ReserveAuctionETH(walletClient, chainId);
    setAwaitingSig(true);
    const { transaction: hash } = await auction.setAuctionReservePrice(
      tokenContract,
      BigInt(tokenId),
      reservePrice,
    );
    setTxHash(hash);
    setAwaitingSig(false);
    setAwaitingTx(true);
    await publicClient.waitForTransactionReceipt({ hash });
    setTxSuccess(true);
    setAwaitingTx(false);
    refetch();
  } catch (e) {
    if (!e.message.includes("User rejected the request")) {
      console.error(e);
      Sentry.captureException(e);
      setTxError(e);
    }
    setAwaitingSig(false);
    setAwaitingTx(false);
  }
};

export const settleV3EthAuction = async (
  publicClient: PublicClient,
  walletClient: WalletClient,
  chainId: number,
  tokenContract: string,
  tokenId: string,
  setters: Setters,
) => {
  const {
    setAwaitingSig,
    setAwaitingTx,
    setTxHash,
    setTxSuccess,
    setTxError,
    refetch,
  } = setters;
  try {
    // @ts-ignore
    const auction = new ReserveAuctionETH(walletClient, chainId);
    setAwaitingSig(true);
    const { transaction: hash } = await auction.settleAuction(
      tokenContract,
      BigInt(tokenId),
    );
    setTxHash(hash);
    setAwaitingSig(false);
    setAwaitingTx(true);
    await publicClient.waitForTransactionReceipt({ hash });
    setTxSuccess(true);
    setAwaitingTx(false);
    refetch();
  } catch (e) {
    if (!e.message.includes("User rejected the request")) {
      console.error(e);
      Sentry.captureException(e);
      setTxError(e);
    }
    setAwaitingSig(false);
    setAwaitingTx(false);
  }
};

export const createV3EthAuction = async (
  publicClient: PublicClient,
  walletClient: WalletClient,
  chainId: number,
  tokenContract: string,
  tokenId: string,
  reservePrice: bigint,
  sellerFundsRecipient: string,
  startTime: number,
  setters: Setters,
) => {
  const {
    setAwaitingSig,
    setAwaitingTx,
    setTxHash,
    setTxSuccess,
    setTxError,
    refetch,
  } = setters;
  try {
    // @ts-ignore
    const auction = new ReserveAuctionETH(walletClient, chainId);
    const duration = BigInt(process.env.AUCTION_DURATION || 86400);
    setAwaitingSig(true);
    const { transaction: hash } = await auction.createAuction(
      tokenContract,
      BigInt(tokenId),
      duration,
      reservePrice,
      sellerFundsRecipient,
      BigInt(startTime),
    );
    setTxHash(hash);
    setAwaitingSig(false);
    setAwaitingTx(true);
    await publicClient.waitForTransactionReceipt({ hash });
    setTxSuccess(true);
    setAwaitingTx(false);
    refetch();
  } catch (e) {
    if (!e.message.includes("User rejected the request")) {
      console.error(e);
      Sentry.captureException(e);
      setTxError(e);
    }
    setAwaitingSig(false);
    setAwaitingTx(false);
  }
};

export const createV3EthAuctionBid = async (
  publicClient: PublicClient,
  walletClient: WalletClient,
  chainId: number,
  tokenContract: string,
  tokenId: string,
  amount: bigint,
  setters: Setters,
) => {
  const {
    setAwaitingSig,
    setAwaitingTx,
    setTxHash,
    setTxSuccess,
    setTxError,
    refetch,
  } = setters;

  try {
    // @ts-ignore
    const auction = new ReserveAuctionETH(walletClient, chainId);
    setAwaitingSig(true);
    const { transaction: hash } = await auction.createBid(
      amount,
      tokenContract,
      BigInt(tokenId),
    );
    setTxHash(hash);
    setAwaitingSig(false);
    setAwaitingTx(true);
    await publicClient.waitForTransactionReceipt({ hash });
    setTxSuccess(true);
    setAwaitingTx(false);
    refetch();
  } catch (e) {
    if (!e.message.includes("User rejected the request")) {
      console.error(e);
      Sentry.captureException(e);
      setTxError(e);
    }
    setAwaitingSig(false);
    setAwaitingTx(false);
  }
};
