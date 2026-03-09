import {
  prepareContractWriteForEngine,
  type ContractWriteRequest,
} from "./sendTransaction";
import { getAddress } from "viem";
import { getCR1155FunctionDataForEngine } from "@catalogworks/cdk-viem/crutils";
import { executeWriteContractAndWait } from "./executeAndWait";
import { CustomError } from "../jobs/jobErrors";
import type { SupportedChainId } from "../../types/chains";
import {
  extractReferralRewardStatus,
  getLogsForTransaction,
} from "./getLogsForTransaction";
import { FAILED_TO_DECODE_LOGS } from "../../constants/jobErrors";
import type { SignatureData } from "../../queries/getTrackDataForId";

/**
 * Executes a signature-based setReferralReward call on a CRC contract. Requires the signer to be a permitted user.
 * @param crcAddress - address of the artists contract
 * @param chainId - chain id of the contract
 * @param artistId - wallet address of the artist
 * @param signatureData - signature data containing signed token data and signature
 */
export const setReferralRewardOnContractWithSignature = async (
  crcAddress: `0x${string}`,
  chainId: SupportedChainId,
  artistId: `0x${string}`,
  signatureData: SignatureData,
) => {
  const functionData = getCR1155FunctionDataForEngine("setReferralReward", [
    signatureData.signed_token_data, // signed tokenData should be signed function call to set referral reward
    signatureData.signature,
    getAddress(artistId),
  ]);

  const writeContractRequest = prepareContractWriteForEngine(
    crcAddress,
    functionData,
    chainId,
  );

  const txHash = await executeWriteContractAndWait(
    artistId,
    writeContractRequest,
  );

  const logs = await getLogsForTransaction(txHash, chainId);

  try {
    const status = extractReferralRewardStatus(logs[0]);
    return { txHash, status };
  } catch (e) {
    throw new CustomError(FAILED_TO_DECODE_LOGS, "failure to decode event");
  }
};

/**
 * Executes a non-signature based setReferralReward call on a CRC contract
 * Requires the caller (engine) to have the AUTH_SCOPE_MANAGER scope on the contract
 * @param crcAddress - address of the artists contract
 * @param chainId - chain id of the contract
 * @param artistId - wallet address of the artist
 * @param referralReward - boolean indicating whether to enable or disable referral rewards
 */
export const setReferralRewardOnContract = async (
  crcAddress: `0x${string}`,
  chainId: SupportedChainId,
  artistId: `0x${string}`,
  referralReward: boolean,
) => {
  const functionData = getCR1155FunctionDataForEngine("setReferralReward", [
    referralReward,
  ]);
  const writeContractRequest = prepareContractWriteForEngine(
    crcAddress,
    functionData,
    chainId,
  );
  const txHash = await executeWriteContractAndWait(
    artistId,
    writeContractRequest,
  );

  const logs = await getLogsForTransaction(txHash, chainId);

  try {
    const status = extractReferralRewardStatus(logs[0]);
    return { txHash, status };
  } catch (e) {
    throw new CustomError(FAILED_TO_DECODE_LOGS, "failure to decode event");
  }
};
