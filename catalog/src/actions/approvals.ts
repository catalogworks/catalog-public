// Utils
import { Catalog, ZoraMedia, ZoraModuleManager } from "@catalogworks/cdk-viem";
import * as Sentry from "@sentry/nextjs";

// Constants
import { addresses } from "@catalogworks/cdk-viem";
import { IERC20_ABI, MAX_UINT_256 } from "@/constants/web3/web3";

// Types
import type { Address, PublicClient, WalletClient } from "viem";

export const isModuleApproved = async (
  publicClient: PublicClient,
  chainId: number,
  userAddress: string,
  moduleAddress: string,
): Promise<boolean> => {
  try {
    // @ts-ignore
    const moduleManager = new ZoraModuleManager(publicClient, chainId);
    const isApproved = await moduleManager.fetchIsModuleApproved(
      userAddress,
      moduleAddress,
    );
    return isApproved;
  } catch (e) {
    console.error(e);
    Sentry.captureException(e);
    throw e;
  }
};

export const setModuleApproval = async (
  walletClient: WalletClient,
  chainId: number,
  moduleAddress: string,
  approved: boolean,
): Promise<string> => {
  try {
    // @ts-ignore
    const moduleManager = new ZoraModuleManager(walletClient, chainId);
    const { transaction: hash } = await moduleManager.setApprovalForModule(
      moduleAddress,
      approved,
    );
    return hash;
  } catch (e) {
    if (!e.message.includes("User rejected the request")) {
      console.error(e);
      Sentry.captureException(e);
    }
    throw e;
  }
};

export const setBatchModuleApproval = async (
  walletClient: WalletClient,
  chainId: number,
  moduleAddresses: string[],
  approved: boolean,
): Promise<string> => {
  try {
    // @ts-ignore
    const moduleManager = new ZoraModuleManager(walletClient, chainId);
    const { transaction: hash } =
      await moduleManager.setBatchApprovalForModules(moduleAddresses, approved);
    return hash;
  } catch (e) {
    if (!e.message.includes("User rejected the request")) {
      console.error(e);
      Sentry.captureException(e);
    }
    throw e;
  }
};

export const setApprovalForAll = async (
  walletClient: WalletClient,
  chainId: number,
  operator: string,
  approved: boolean,
  isCnft: boolean,
): Promise<string> => {
  try {
    const contract = isCnft
      ? // @ts-ignore
        new Catalog(walletClient, chainId)
      : // @ts-ignore
        new ZoraMedia(walletClient, chainId);
    const { transaction: hash } = await contract.setApprovalForAll(
      operator,
      approved,
    );
    return hash;
  } catch (e) {
    if (!e.message.includes("User rejected the request")) {
      console.error(e);
      Sentry.captureException(e);
    }
    throw e;
  }
};

export const isApprovedForAll = async (
  publicClient: PublicClient,
  chainId: number,
  owner: string,
  operator: string,
  tokenContract: string,
): Promise<boolean> => {
  const isCnft = tokenContract === addresses.mainnet.catalog;
  const contract = isCnft
    ? // @ts-ignore
      new Catalog(publicClient, chainId)
    : // @ts-ignore
      new ZoraMedia(publicClient, chainId);
  try {
    return await contract.fetchIsApprovedForAll(owner, operator);
  } catch (e) {
    console.error(e);
    Sentry.captureException(e);
    throw e;
  }
};

export const approveErc20 = async (
  publicClient: PublicClient,
  walletClient: WalletClient,
  spender: string,
  erc20: string,
): Promise<Address> => {
  try {
    const { request } = await publicClient.simulateContract({
      address: erc20 as Address,
      abi: IERC20_ABI,
      functionName: "approve",
      args: [spender as Address, MAX_UINT_256],
    });
    return await walletClient.writeContract(request);
  } catch (e) {
    if (!e.message.includes("User rejected the request")) {
      console.error(e);
      Sentry.captureException(e);
    }
    throw e;
  }
};
