import type { Deployments } from "./deployments";

export const multicallDeployments: Deployments = {
  84532: "0xcA11bde05977b3631167028862bE2a173976CA11",
  8453: "0xcA11bde05977b3631167028862bE2a173976CA11",
};

export const multicallAbi = [
  {
    name: "aggregate",
    type: "function",
    inputs: [
      {
        name: "calls",
        type: "tuple[]",
        components: [
          { name: "target", type: "address" },
          { name: "callData", type: "bytes" },
        ],
      },
    ],
    outputs: [
      { name: "blockNumber", type: "uint256" },
      { name: "returnData", type: "bytes[]" },
    ],
    stateMutability: "nonpayable",
  },
] as const;
