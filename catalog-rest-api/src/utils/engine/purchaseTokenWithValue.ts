import {
  prepareContractWriteForEngine,
  type ContractWriteRequest,
} from "./sendTransaction";
import { zeroAddress, type Address } from "viem";
import { numberToUSDCAmount } from "@catalogworks/cdk-viem/utils";
import { getCR1155FunctionDataForEngine } from "@catalogworks/cdk-viem/crutils";
import { executeWriteContractAndWait } from "./executeAndWait";
import { purchaseLogger } from "../../workers/purchaseCRTrackWorker";
import type { SupportedChainId } from "../../types/chains";

export const preparePurchaseTokenWithValue = (
  crContractAddress: `0x${string}`,
  chainId: SupportedChainId,
  tokenId: number,
  recipient: `0x${string}`,
  purchasePrice: number,
  referrerId?: Address,
): ContractWriteRequest => {
  const usdcPrice = numberToUSDCAmount(purchasePrice);
  const functionData = getCR1155FunctionDataForEngine(
    "purchaseTokenWithValue",
    [
      recipient,
      BigInt(tokenId),
      BigInt(1),
      usdcPrice,
      referrerId ?? zeroAddress,
      zeroAddress,
    ],
  );

  return prepareContractWriteForEngine(
    crContractAddress,
    functionData,
    chainId,
  );
};

export const purchaseTokenWithValue = async (
  crContractAddress: `0x${string}`,
  chainId: SupportedChainId,
  tokenId: number,
  recipient: `0x${string}`,
  purchasePrice: number,
  referrerId?: Address,
): Promise<`0x${string}`> => {
  purchaseLogger(
    "green",
    "observe",
    "info",
    `purchaseWithValue(crc=${crContractAddress}, tokenId=${tokenId}, recipient=${recipient}, purchasePrice=${purchasePrice})`,
  );
  const writeContractRequest = preparePurchaseTokenWithValue(
    crContractAddress,
    chainId,
    tokenId,
    recipient,
    purchasePrice,
    referrerId,
  );

  return await executeWriteContractAndWait(recipient, writeContractRequest);
};
