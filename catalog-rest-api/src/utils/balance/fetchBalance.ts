import {
  http,
  createPublicClient,
  formatEther,
  formatUnits,
  type Address,
} from "viem";
import type { SupportedChainId } from "../../types/chains";
import { base, baseSepolia } from "viem/chains";
import { USDC_BALANCE_ABI, usdcDeployments } from "../../constants/usdc";
import { MIN_ETH_BALANCE, MIN_USDC_BALANCE } from "../../constants/balances";
import type { EndpointNotificationOrigin } from "../../types/discord";
import { notifyDiscord } from "../discord";
import { CustomError } from "../jobs/jobErrors";
import {
  ETH_BALANCE_BELOW_THRESHOLD,
  USDC_BALANCE_BELOW_THRESHOLD,
} from "../../constants/jobErrors";

export const fetchEthBalance = async (
  address: Address,
  chainId: SupportedChainId,
): Promise<number> => {
  try {
    const client = createPublicClient({
      chain: chainId === baseSepolia.id ? baseSepolia : base,
      transport: http(),
    });

    // Get balance in Wei
    const balanceWei = await client.getBalance({
      address: address as `0x${string}`,
    });

    // Convert Wei to ETH and return as number
    return Number(formatEther(balanceWei));
  } catch (e) {
    console.error("Error fetching ETH balance:", e);
    throw e; // Re-throw the error instead of silently returning 5
  }
};

export const fetchUsdcBalance = async (
  walletAddress: string,
  chainId: SupportedChainId,
): Promise<number> => {
  const usdcContractAddress = usdcDeployments[chainId];
  try {
    const client = createPublicClient({
      chain: chainId === baseSepolia.id ? baseSepolia : base,
      transport: http(),
    });

    // Call balanceOf function on the USDC contract
    const balanceWei = await client.readContract({
      address: usdcContractAddress as `0x${string}`,
      abi: USDC_BALANCE_ABI,
      functionName: "balanceOf",
      args: [walletAddress as `0x${string}`],
    });

    // USDC uses 6 decimals (unlike ETH which uses 18)
    return Number(formatUnits(balanceWei, 6));
  } catch (e) {
    console.error("Error fetching USDC balance:", e);
    throw e;
  }
};

export const checkBalances = async (
  endpoint: EndpointNotificationOrigin,
  chainId: SupportedChainId,
) => {
  try {
    const promises = [
      fetchEthBalance(process.env.THIRDWEB_BACKEND_WALLET as Address, chainId),
      fetchUsdcBalance(process.env.THIRDWEB_BACKEND_WALLET as Address, chainId),
    ];

    const [ethBalance, usdcBalance] = await Promise.all(promises);
    console.log("eth balance=%s usdc balance=%s", ethBalance, usdcBalance);

    if (ethBalance < MIN_ETH_BALANCE) {
      notifyDiscord(
        endpoint,
        new CustomError(
          ETH_BALANCE_BELOW_THRESHOLD,
          `current eth balance: ${ethBalance} (base ${
            chainId === baseSepolia.id ? "sepolia" : ""
          })`,
        ),
        {
          notifyEng: chainId === base.id,
          chainId,
        },
        "Low ETH Balance",
      );
    }

    if (usdcBalance < MIN_USDC_BALANCE) {
      // alert
      notifyDiscord(
        endpoint,
        new CustomError(
          USDC_BALANCE_BELOW_THRESHOLD,
          `current usdc balance: ${usdcBalance} (base ${
            chainId === baseSepolia.id ? "sepolia" : ""
          })`,
        ),
        {
          notifyEng: chainId === base.id,
          chainId,
        },
        "Low USDC Balance",
      );
    }
  } catch (error) {}
};
