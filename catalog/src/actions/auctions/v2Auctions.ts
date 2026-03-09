// Utils
import { ZoraAuctionHouse } from "@catalogworks/cdk-viem";
import * as Sentry from "@sentry/nextjs";

// Types
import type { PublicClient, WalletClient } from "viem";
import type { Setters } from "@/types/setters";

export const cancelV2Auction = async (
  publicClient: PublicClient,
  walletClient: WalletClient,
  chainId: number,
  auctionId: bigint,
  setters: Setters,
) => {
  const {
    setAwaitingTx,
    setAwaitingSig,
    setTxHash,
    setTxError,
    setTxSuccess,
    refetch,
  } = setters;
  try {
    // @ts-ignore
    const auctionHouse = new ZoraAuctionHouse(walletClient, chainId);
    setAwaitingSig(true);
    const { transaction: hash } = await auctionHouse.cancelAuction(auctionId);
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

export const updateV2Auction = async (
  publicClient: PublicClient,
  walletClient: WalletClient,
  chainId: number,
  auctionId: bigint,
  newReservePrice: bigint,
  setters: Setters,
) => {
  const {
    setAwaitingTx,
    setAwaitingSig,
    setTxHash,
    setTxError,
    setTxSuccess,
    refetch,
  } = setters;
  try {
    // @ts-ignore
    const auctionHouse = new ZoraAuctionHouse(walletClient, chainId);
    setAwaitingSig(true);
    const { transaction: hash } = await auctionHouse.setAuctionReservePrice(
      auctionId,
      newReservePrice,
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

export const settleV2Auction = async (
  publicClient: PublicClient,
  walletClient: WalletClient,
  chainId: number,
  auctionId: bigint,
  setters: Setters,
) => {
  const {
    setAwaitingTx,
    setAwaitingSig,
    setTxHash,
    setTxError,
    setTxSuccess,
    refetch,
  } = setters;

  try {
    // @ts-ignore
    const auctionHouse = new ZoraAuctionHouse(walletClient, chainId);
    setAwaitingSig(true);
    const { transaction: hash } = await auctionHouse.endAuction(auctionId);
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

export const placeV2AuctionBid = async (
  publicClient: PublicClient,
  walletClient: WalletClient,
  chainId: number,
  auctionId: bigint,
  amount: bigint,
  setters: Setters,
) => {
  const {
    setAwaitingTx,
    setAwaitingSig,
    setTxHash,
    setTxError,
    setTxSuccess,
    refetch,
  } = setters;
  try {
    setAwaitingSig(true);
    // @ts-ignore
    const auctionHouse = new ZoraAuctionHouse(walletClient, chainId);
    const { transaction: hash } = await auctionHouse.createBid(
      auctionId,
      amount,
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

export const acceptV2AuctionSplitRequest = async (
  publicClient: PublicClient,
  walletClient: WalletClient,
  auctionId: bigint,
  chainId: number,
  setters: any,
) => {
  const {
    setAwaitingSignature,
    setAcceptingSplitRequest,
    setSplitRequestAccepted,
  } = setters;
  // @ts-ignore
  const auctionHouse = new ZoraAuctionHouse(walletClient, chainId);
  setAwaitingSignature(true);
  const { transaction: hash } = await auctionHouse.setAuctionApproval(
    auctionId,
    true,
  );
  setAwaitingSignature(false);
  setAcceptingSplitRequest(true);
  await publicClient.waitForTransactionReceipt({ hash });
  setAcceptingSplitRequest(false);
  setSplitRequestAccepted(true);
};
