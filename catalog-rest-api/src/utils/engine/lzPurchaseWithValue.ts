// Constants
import { MISSING_SIGNATURES } from "../../constants/jobErrors";
import { zeroAddress, type Address } from "viem";

// Types
import type { TrackAndSignatures } from "../../queries/getTrackDataForId";
import {
  prepareContractWriteForEngine,
  type ContractWriteRequest,
} from "./sendTransaction";

// Utils
import { numberToUSDCAmount } from "@catalogworks/cdk-viem/utils";
import { getCR1155FunctionDataForEngine } from "@catalogworks/cdk-viem/crutils";
import { executeWriteContractAndWait } from "./executeAndWait";
import { purchaseLogger } from "../../workers/purchaseCRTrackWorker";
import { CustomError } from "../jobs/jobErrors";
import {
  extractTokenIdFromMintConfiguration,
  getLogsForTransaction,
} from "./getLogsForTransaction";
import type { SupportedChainId } from "../../types/chains";
import { decodeCR1155TokenConfig } from "./decode";

export const prepareLazyPurchaseTokenWithValue = (
  crContractAddress: Address,
  chainId: SupportedChainId,
  buyer: Address,
  purchasePrice: number,
  trackAndSignatures: TrackAndSignatures,
  referrerId?: Address,
): ContractWriteRequest => {
  if (!trackAndSignatures.track_signatures[0]) {
    throw new CustomError(
      MISSING_SIGNATURES,
      "missing signatures for track to be lazily purchased",
    );
  }

  const { signed_token_data, signature } =
    trackAndSignatures.track_signatures[0];
  const usdcPrice = numberToUSDCAmount(purchasePrice);

  const decoded = decodeCR1155TokenConfig(signed_token_data);
  console.log("decoded CR115TokenConfig: ", decoded);

  const functionData = getCR1155FunctionDataForEngine(
    "lzPurchaseTokenWithValue",
    [
      signed_token_data as `0x${string}`,
      signature as `0x${string}`,
      buyer,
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

/**
 * Executes a lazyPurchaseWithValue on behalf of a buyer
 * @param crContractAddress - artist cr contract address
 * @param chainId - chain of contract
 * @param buyer - recipient of the token
 * @param purchasePrice - price of token in USDC (dollar amount)
 * @param trackAndSignatures - track and signature data to be used in lazy purchase
 * @returns a promise resulting in the tokenId
 * */
export const lazyPurchaseTokenWithValue = async (
  crContractAddress: Address,
  chainId: SupportedChainId,
  buyer: Address,
  purchasePrice: number,
  trackAndSignatures: TrackAndSignatures,
  referrerId?: Address,
): Promise<{
  tokenId: bigint;
  transactionHash: `0x${string}`;
}> => {
  purchaseLogger(
    "green",
    "observe",
    "info",
    `lzPurchaseWithValue(crc=${crContractAddress}, recipient=${buyer}, purchasePrice=${purchasePrice})`,
  );
  const writeContractRequest = prepareLazyPurchaseTokenWithValue(
    crContractAddress,
    chainId,
    buyer,
    purchasePrice,
    trackAndSignatures,
    referrerId,
  );

  const transactionHash = await executeWriteContractAndWait(
    buyer,
    writeContractRequest,
  );
  const logs = await getLogsForTransaction(transactionHash, chainId);
  const tokenId = extractTokenIdFromMintConfiguration(logs[0]);
  return {
    tokenId,
    transactionHash,
  };
};
