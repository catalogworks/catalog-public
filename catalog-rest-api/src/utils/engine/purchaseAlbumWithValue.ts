import {
  prepareContractWriteForEngine,
  type ContractWriteRequest,
} from "./sendTransaction";
import { zeroAddress, type Address } from "viem";
import { numberToUSDCAmount } from "@catalogworks/cdk-viem/utils";
import { getCR1155FunctionDataForEngine } from "@catalogworks/cdk-viem/crutils";
import { executeWriteContractAndWait } from "./executeAndWait";
import { purchaseAlbumLogger } from "../../workers/purchaseCRAlbumWorker";
import type { SupportedChainId } from "../../types/chains";

export const preparePurchaseAlbumWithValue = (
  crContractAddress: Address,
  chainId: SupportedChainId,
  albumId: bigint,
  recipient: Address,
  purchasePrice: number,
  referrerId?: Address,
): ContractWriteRequest => {
  const usdcPrice = numberToUSDCAmount(purchasePrice);
  const functionData = getCR1155FunctionDataForEngine(
    "purchaseAlbumWithValue",
    [recipient, albumId, usdcPrice, referrerId ?? zeroAddress, zeroAddress],
  );

  return prepareContractWriteForEngine(
    crContractAddress,
    functionData,
    chainId,
  );
};

export const purchaseAlbumWithValue = async (
  crContractAddress: Address,
  chainId: SupportedChainId,
  albumId: bigint,
  recipient: Address,
  purchasePrice: number,
  referrerId?: Address,
) => {
  purchaseAlbumLogger(
    "green",
    "observe",
    "info",
    `purchaseAlbumWithValue(crc=${crContractAddress}, albumId=${albumId}, recipient=${recipient}, purchasePrice=${purchasePrice})`,
  );
  const writeContractRequest = preparePurchaseAlbumWithValue(
    crContractAddress,
    chainId,
    albumId,
    recipient,
    purchasePrice,
    referrerId,
  );

  return await executeWriteContractAndWait(recipient, writeContractRequest);
};
