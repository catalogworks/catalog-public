import type { Abi } from "viem";

export interface SplitConfig {
  recipients: `0x${string}`[];
  allocations: number[];
  totalAllocation: number;
  distributionIncentive: number;
}

export interface SplitsCreation {
  split_address: `0x${string}`;
  transaction_hash: `0x${string}` | null;
  owner: `0x${string}`;
  creator: `0x${string}`;
  salt: `0x${string}`;
  split: SplitConfig;
  chain_id: 84532 | 8453;
}

export interface SplitDistribution {
  split: SplitConfig;
  token: `0x${string}`;
  distributor: `0x${string}`;
  transaction_hash: `0x${string}` | null;

}

export interface SplitsResponse {
  splits_creation: SplitsCreation[];
}

export interface SplitsFunctionDataForEngine {
  functionName: "createSplitDeterministic" | "distribute";
  args: [SplitConfig, `0x${string}`, `0x${string}`, `0x${string}`] | [SplitConfig, `0x${string}`, `0x${string}`];
  abi: Abi;
}
