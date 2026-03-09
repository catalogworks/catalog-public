// Utils
import { SplitsClient } from "@0xsplits/splits-sdk";
import * as Sentry from "@sentry/nextjs";

// Constants
import { CREATE_SPLIT_MODAL, UPDATE_SPLIT_MODAL } from "@/constants/modals";
const apiKey = process.env.SPLITS_API_KEY;

// Types
import type { WalletClient, PublicClient, Address } from "viem";
import type { CreateSplitProps } from "@/types/splits";
import type { Chain } from "viem/chains";

const createDataClient = (chain: Chain, publicClient: PublicClient) =>
  new SplitsClient({
    chainId: chain.id,
    publicClient,
    apiConfig: { apiKey },
  }).dataClient;

const createSplitsClient = ({
  chain,
  walletClient,
  publicClient,
}: {
  chain: Chain;
  walletClient: WalletClient;
  publicClient: PublicClient;
}) =>
  new SplitsClient({
    chainId: chain.id,
    publicClient,
    walletClient,
    apiConfig: { apiKey },
  }).splitV1;

// READ
export const getSplitMetadata = async (
  chain: Chain,
  publicClient: PublicClient,
  splitAddress: Address,
) => {
  const dataClient = createDataClient(chain, publicClient);
  return await dataClient?.getSplitMetadata({
    chainId: chain.id,
    splitAddress,
  });
};

export const getRelatedSplits = async (
  chain: Chain,
  publicClient: PublicClient,
  address: Address,
) => {
  const dataClient = createDataClient(chain, publicClient);
  return await dataClient.getRelatedSplits({ chainId: chain.id, address });
};

export const getSplitEarnings = async (
  chain: Chain,
  publicClient: PublicClient,
  splitAddress: Address,
) => {
  const dataClient = createDataClient(chain, publicClient);
  const erc20TokenList = [];
  const splitEarnings = await dataClient.getSplitEarnings({
    chainId: chain.id,
    splitAddress,
    erc20TokenList,
  });
  return splitEarnings;
};

export const getUserEarnings = async (
  chain: Chain,
  publicClient: PublicClient,
  userAddress: Address,
) => {
  const dataClient = createDataClient(chain, publicClient);
  return await dataClient.getUserEarnings({
    chainId: chain.id,
    userAddress,
  });
};

// WRITE
export const createSplit = async ({
  chain,
  walletClient,
  publicClient,
  recipients,
  controller,
  closeSignatureModal,
  setTxHash,
  openModal,
}: CreateSplitProps) => {
  const splitsClient = createSplitsClient({
    chain,
    walletClient,
    publicClient,
  });
  try {
    const { txHash } = await splitsClient.submitCreateSplitTransaction({
      recipients,
      controller,
      distributorFeePercent: 0,
    });
    closeSignatureModal();
    openModal(CREATE_SPLIT_MODAL);
    setTxHash(txHash);
    return await publicClient.waitForTransactionReceipt({ hash: txHash });
  } catch (e) {
    if (!e.message.includes("User rejected the request")) {
      console.error(e);
      Sentry.captureException(e);
    }
    throw e;
  }
};

export const updateSplit = async ({
  chain,
  walletClient,
  publicClient,
  splitAddress,
  recipients,
  distributorFeePercent,
  closeSignatureModal,
  setTxHash,
  openModal,
}: CreateSplitProps) => {
  const splitsClient = createSplitsClient({
    chain,
    walletClient,
    publicClient,
  });
  try {
    const { txHash } = await splitsClient.submitUpdateSplitTransaction({
      splitAddress,
      recipients,
      distributorFeePercent,
    });
    closeSignatureModal();
    openModal(UPDATE_SPLIT_MODAL);
    setTxHash(txHash);
    return await publicClient.waitForTransactionReceipt({ hash: txHash });
  } catch (e) {
    if (!e.message.includes("User rejected the request")) {
      console.error(e);
      Sentry.captureException(e);
    }
    throw e;
  }
};
