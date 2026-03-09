/**
 * Utility functions for split correction
 */

import {
  http,
  bytesToHex,
  type Address,
  getAddress,
  createPublicClient,
  type PublicClient,
} from "viem";
import { SplitsClient, type CreateSplitV2Config } from "@0xsplits/splits-sdk";
import { SplitV2Type } from "@0xsplits/splits-sdk/types";
import { base, baseSepolia } from "viem/chains";
import type { SplitConfig } from "../src/types/splits";

/**
 * Generates a random salt for deterministic split generation
 * @returns A random hex string to use as salt
 */
export const generateSalt = () => {
  const randomBytes = crypto.getRandomValues(new Uint8Array(32));
  return bytesToHex(randomBytes);
};

/**
 * Determines the split address for a given configuration
 * @param chainId The blockchain chain ID
 * @param args Split configuration arguments
 * @returns The deterministic split address
 */
export const determineSplitAddress = async (
  chainId: number,
  args: CreateSplitV2Config,
) => {
  const client = createPublicClient({
    chain: chainId === baseSepolia.id ? baseSepolia : base,
    transport: http(),
  });

  const dataClient = new SplitsClient({
    chainId,
    publicClient: client as PublicClient,
    apiConfig: {
      apiKey: process.env.SPLITS_API_KEY as string,
    },
  });

  try {
    const res = await dataClient.splitV2?.predictDeterministicAddress(args);
    return res?.splitAddress as Address;
  } catch (error) {
    throw error;
  }
};

/**
 * Formats upload recipients into the format expected by the Splits SDK
 * @param split The split configuration
 * @returns Formatted recipients array with addresses and percentages
 */
const formatUploadRecipients = (split: SplitConfig) => {
  const recipients = split.recipients.map((id, i) => ({
    address: getAddress(id),
    percentAllocation: Number(split.allocations[i]),
  }));

  return recipients;
};

/**
 * Generates split arguments for the Splits SDK
 * @param controller The controller address
 * @param split The split configuration
 * @param salt The salt for deterministic address generation
 * @returns Configuration for creating a split
 */
export const generateSplitArgs = (
  controller: Address,
  split: SplitConfig,
  salt: Address,
) => {
  const recipients = formatUploadRecipients(split);
  return {
    recipients,
    distributorFeePercent: 0,
    totalAllocationPercent: 100,
    splitType: SplitV2Type.Push,
    controller,
    creator: controller,
    creatorAddress: controller,
    ownerAddress: controller,
    salt,
  };
};
