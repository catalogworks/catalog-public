import type { SignatureData } from "../../queries/getTrackDataForId";

import {
  prepareContractWriteForEngine,
  type ContractWriteRequest,
} from "./sendTransaction";
import { getAddress } from "viem";
import { getCR1155FunctionDataForEngine } from "@catalogworks/cdk-viem/crutils";
import { executeWriteContractAndWait } from "./executeAndWait";
import { setupCRAlbumLogger } from "../../workers/setupCRAlbumWorker";
import {
  extractAlbumIdFromMintConfiguration,
  getLogsForTransaction,
} from "./getLogsForTransaction";
import { CustomError } from "../jobs/jobErrors";
import { FAILED_TO_DECODE_LOGS } from "../../constants/jobErrors";
import type { SupportedChainId } from "../../types/chains";

export const prepareSetAlbumMintConfiguration = (
  crContractAddress: `0x${string}`,
  chainId: SupportedChainId,
  artistId: `0x${string}`,
  signatureData: SignatureData,
): ContractWriteRequest => {
  const functionData = getCR1155FunctionDataForEngine(
    "setAlbumMintConfiguration",
    [
      signatureData.signed_token_data,
      signatureData.signature,
      getAddress(artistId),
    ],
  );

  return prepareContractWriteForEngine(
    crContractAddress,
    functionData,
    chainId,
  );
};

/**
 * executes a signature-based setAlbumMintConfiguration call
 * @param crcAddress - address of artists contract
 * @param artistId - wallet address of artist
 * @param signatureData - album signature data
 * @params returns promise resolving to transaction hash
 * */
export const setAlbumMintConfiguration = async (
  crcAddress: `0x${string}`,
  chainId: SupportedChainId,
  artistId: `0x${string}`,
  signatureData: SignatureData,
) => {
  setupCRAlbumLogger(
    "green",
    "observe",
    "info",
    `setAlbumMintConfiguration(crc=${crcAddress}, signature=${signatureData.signature}, signed_token_data=${signatureData.signed_token_data})`,
  );
  const writeContractRequest = prepareSetAlbumMintConfiguration(
    crcAddress,
    chainId,
    artistId,
    signatureData,
  );

  const txHash = await executeWriteContractAndWait(
    artistId,
    writeContractRequest,
  );

  const logs = await getLogsForTransaction(txHash, chainId);
  try {
    const albumId = extractAlbumIdFromMintConfiguration(logs[0]);
    return { txHash, albumId };
  } catch (e) {
    throw new CustomError(FAILED_TO_DECODE_LOGS, "failure to decode event");
  }
};
