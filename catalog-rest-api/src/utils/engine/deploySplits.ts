// Constants
import { baseSepolia } from "viem/chains";
import { splitV2Deployments, splitV2FactoryABI } from "../../constants/splits";
import { SplitsClient, SplitV2Client } from "@0xsplits/splits-sdk";

// Types
import type {
  SplitConfig,
  SplitsCreation,
  SplitsFunctionDataForEngine,
} from "../../types/splits";

// Utils
import { getSplitsForPayoutAddresses } from "../../queries/getSplitsForPayoutAddresses";
import type { ContractWriteRequest } from "./sendTransaction";
import { executeWriteContractAndWait } from "./executeAndWait";
import { storeSplits } from "../../mutations/storeSplits";
import { getAddress } from "viem";
import { prepareSplitMulticalls } from "./deploySplitsMulticall";
import type { SupportedChainId } from "../../types/chains";

const isDecimal = (num: number) => num - Math.floor(num) > 0;

export const scaleAllocationsToIntegers = (
  allocations: number[],
  totalAllocation: number,
) => {
  // first scale by 1e4 (because SplitSDK does so w/o documenting this)
  for (let i = 0; i < allocations.length; i++) {
    allocations[i] *= 1e4;
    allocations[i] = Math.round(allocations[i] * 100) / 100.0;
  }

  totalAllocation *= 1e4;

  // ease any remaining decimal values by repeatedly scaling by 10
  while (allocations.some((x) => isDecimal(x))) {
    for (let i = 0; i < allocations.length; i++) {
      allocations[i] *= 10;
      // Javascript likes to play sometimes w/ numerical accuracy, so we clamp rounding to 2 decimal points.
      // This ensures we don't get insanely large numbers
      allocations[i] = Math.round(allocations[i] * 100) / 100.0;
    }
    totalAllocation *= 10;
  }

  return { allocations, totalAllocation };
};

/**
 * transforms a SplitConfig into a format suitable for being sent on-chain
 */
export const toValidatedSplitConfig = (split: SplitConfig): SplitConfig => {
  const scaled = scaleAllocationsToIntegers(
    split.allocations,
    split.totalAllocation,
  );

  return {
    ...split,
    allocations: scaled.allocations,
    totalAllocation: scaled.totalAllocation,
    recipients: split.recipients.map((x) => getAddress(x)),
  };
};

/**
 * prepares a split creation into a contract write request, for use in engine
 */
const prepareSplitFunctionData = (split: SplitsCreation) => {
  const functionData: SplitsFunctionDataForEngine = {
    functionName: "createSplitDeterministic",
    args: [
      toValidatedSplitConfig(split.split),
      split.owner,
      split.creator,
      split.salt,
    ],
    abi: splitV2FactoryABI,
  };
  return functionData;
};

export interface SplitContractWrite {
  contractWriteRequest: ContractWriteRequest;
  split: SplitsCreation;
}

const prepareSplitsFunctionData = (splitCreations: SplitsCreation[]) => {
  const splitsToDeploy = splitCreations.filter((x) => !x.transaction_hash);
  const functionData: SplitsFunctionDataForEngine[] = [];
  for (const split of splitsToDeploy) {
    functionData.push(prepareSplitFunctionData(split));
  }
  return functionData;
};

export const prepareSplitsForMulticall = (
  splits: SplitsCreation[],
  chainId: SupportedChainId,
) => {
  const splitWrites = prepareSplitsFunctionData(splits);
  if (splitWrites.length === 0) {
    // no splits to relay
    return null;
  }
  return prepareSplitMulticalls(
    splitV2Deployments[chainId],
    splitWrites,
    chainId,
  );
};

/**
 * Filters out any splits that are already onchain
 * */
const filterOutDeployedSplits = async (
  splits: SplitsCreation[],
  chainId: number,
) => {
  const dataClient = new SplitsClient({
    chainId,
    apiConfig: {
      apiKey: process.env.SPLITS_API_KEY as string,
    },
  }).dataClient;

  let filteredSplits: SplitsCreation[] = [];
  const toMarkAsUsed: SplitsCreation[] = [];
  for (const split of splits) {
    try {
      const data = await dataClient?.getSplitMetadata({
        chainId,
        splitAddress: split.split_address,
      });
      if (data) {
        // need to set transaction_hash to some value or else well keep hitting this every time
        console.log(
          "found an existing split for an unprocessed splits_creation",
          split.split_address,
        );
        split.transaction_hash = "0xUSED";
        toMarkAsUsed.push(split);
      } else {
        filteredSplits.push(split);
      }
    } catch (e) {
      // 0xSplits throws an error when you ask about a split that does not exist yet
      filteredSplits.push(split);
    }
  }

  return filteredSplits;
};

export interface PreparedSplitsRequest {
  fetchedSplitCreations: SplitsCreation[];
  splitCreations: SplitsCreation[];
  contractWriteRequest: ContractWriteRequest | null;
}

export const prepareSplitsIfNeeded = async (
  chainId: SupportedChainId,
  payoutAddresses: `0x${string}`[],
): Promise<PreparedSplitsRequest> => {
  const fetchedSplitCreations = (
    await getSplitsForPayoutAddresses(payoutAddresses, chainId)
  ).filter((x) => !x.transaction_hash);

  const splitCreations = await filterOutDeployedSplits(
    fetchedSplitCreations,
    chainId,
  );
  const contractWriteRequest = prepareSplitsForMulticall(
    splitCreations,
    chainId,
  );

  return {
    contractWriteRequest,
    fetchedSplitCreations,
    splitCreations,
  };
};

export const deployPreparedSplitsIfNeeded = async (
  artistId: `0x${string}`,
  preparedSplits: PreparedSplitsRequest,
) => {
  const { fetchedSplitCreations, splitCreations, contractWriteRequest } =
    preparedSplits;
  if (!contractWriteRequest) {
    // there are no new splits to relay
    return;
  }
  const txId = await executeWriteContractAndWait(
    artistId,
    contractWriteRequest,
  );
  console.log("txId for split multicall=", txId);

  for (const split of splitCreations) {
    split.transaction_hash = txId;
  }

  await storeSplits(fetchedSplitCreations);
};

/**
 * Deploys any payout addresses that have not yet been deployed as 0xSplits
 */
export const deploySplitsIfNeeded = async (
  artistId: `0x${string}`,
  chainId: SupportedChainId,
  payoutAddresses: `0x${string}`[],
) => {
  if (
    payoutAddresses.length === 1 &&
    payoutAddresses[0].toLowerCase() === artistId.toLowerCase()
  ) {
    // no splits to deploy
    return;
  }
  const preparedSplitsRequest = await prepareSplitsIfNeeded(
    chainId,
    payoutAddresses,
  );
  await deployPreparedSplitsIfNeeded(artistId, preparedSplitsRequest);
};
