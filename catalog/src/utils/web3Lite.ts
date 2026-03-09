// Constants
import { IERC20_ABI } from "@/constants/web3/web3";

// Types
import type { Address, PublicClient } from "viem";

export const getEtherscanUrlForTx = (txHash: string): string => {
  return `${process.env.ETHERSCAN_URL}/tx/${txHash}`;
};

export const concatAddr = (address: string): string => address?.substring(0, 6);

export const hasUserApprovedErc20ForSpender = async (
  user: string,
  spender: string,
  token: string,
  amount: bigint,
  publicClient: PublicClient,
): Promise<boolean> => {
  // @ts-ignore
  const allowance = await publicClient.readContract({
    address: token as Address,
    abi: IERC20_ABI,
    functionName: "allowance",
    args: [user as Address, spender as Address],
  });
  return allowance >= amount;
};
