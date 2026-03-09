import {
  prepareContractWriteForEngine,
  type ContractWriteRequest,
} from "./sendTransaction";
import { zeroAddress, parseEther } from "viem";
import { getCosignFunctionDataForEngine } from "@catalogworks/cdk-viem/cosignutils";
import { baseSepolia, base } from "viem/chains";
import { executeWriteContractAndWait } from "./executeAndWait";
import { purchaseCosignTokenLogger } from "../../workers/purchaseCosignTokenWorker";

export const preparePurchaseCosignToken = (
  cosignContractAddress: `0x${string}`,
  tokenId: number | string,
  recipient: `0x${string}`,
  chainId: 84532 | 8453,
  referralAddress0?: `0x${string}` | string,
  referralAddress1?: `0x${string}` | string,
): ContractWriteRequest => {
  const functionData = getCosignFunctionDataForEngine(
    "purchaseTokenForRecipient",
    [
      parseEther("0.001"),
      BigInt(tokenId),
      BigInt(1),
      recipient,
      referralAddress0 ? (referralAddress0 as `0x${string}`) : zeroAddress,
      referralAddress1 ? (referralAddress1 as `0x${string}`) : zeroAddress,
    ],
  );

  return prepareContractWriteForEngine(
    cosignContractAddress,
    functionData,
    chainId === 84532 ? baseSepolia.id : base.id,
  );
};

export const purchaseCosignToken = async (
  cosignContractAddress: `0x${string}`,
  tokenId: number | string,
  recipient: `0x${string}`,
  chainId: 84532 | 8453,
  referralAddress0?: `0x${string}` | string,
  referralAddress1?: `0x${string}` | string,
): Promise<`0x${string}`> => {
  purchaseCosignTokenLogger(
    "green",
    "observe",
    "info",
    `purchase cosign token, contract=${cosignContractAddress}, chainId=${chainId} tokenId=${tokenId}, recipient=${recipient})`,
  );

  const writeContractRequest = preparePurchaseCosignToken(
    cosignContractAddress,
    tokenId,
    recipient,
    chainId,
    referralAddress0,
    referralAddress1,
  );

  return await executeWriteContractAndWait(recipient, writeContractRequest);
};
