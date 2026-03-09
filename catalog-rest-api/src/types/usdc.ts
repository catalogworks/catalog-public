import type { USDC_TRANSFER_WITH_AUTH_ABI } from "../constants/usdc";

export interface USDCFunctionDataForEngine {
  functionName: "transferWithAuthorization";
  args: [
    from: `0x${string}`, // address
    to: `0x${string}`, // address
    value: bigint, // uint256
    validAfter: bigint, // uint256
    validBefore: bigint, // uint256
    nonce: `0x${string}`, // bytes32
    v: number, // uint8
    r: `0x${string}`, // bytes32
    s: `0x${string}`, // bytes32
  ];
  abi: typeof USDC_TRANSFER_WITH_AUTH_ABI;
}
