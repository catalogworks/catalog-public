import type { Abi } from "viem";

export interface MultiCallDataForEngine {
  functionName: "aggregate";
  args: [{target: `0x${string}`, callData: `0x${string}`}[]];
  abi: Abi;
}
