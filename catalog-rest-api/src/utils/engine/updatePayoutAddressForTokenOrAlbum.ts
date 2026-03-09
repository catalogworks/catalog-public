import type { PayoutSignatureData } from "../../queries/getUpdatePayoutSignatures";

import {
  prepareContractWriteForEngine,
  type ContractWriteRequest,
} from "./sendTransaction";
import { getAddress } from "viem";
import { getCR1155FunctionDataForEngine } from "@catalogworks/cdk-viem/crutils";
import { baseSepolia } from "viem/chains";
import { executeWriteContractAndWait } from "./executeAndWait";
import { updateCRPayoutLogger } from "../../workers/updateCRPayoutWorker";

export const prepareUpdatePayoutAddressForTokenOrAlbum = (
  crContractAddress: `0x${string}`,
  artistId: `0x${string}`,
  signatureData: PayoutSignatureData,
): ContractWriteRequest => {
  const functionData = getCR1155FunctionDataForEngine(
    "updatePayoutAddressForTokenOrAlbum",
    [signatureData.encoded_data, signatureData.signature, getAddress(artistId)],
  );

  return prepareContractWriteForEngine(
    crContractAddress,
    functionData,
    baseSepolia.id,
  );
};

/**
 * executes a signature-based updatePayoutAddressForTokenOrAlbum call
 * @param crcAddress - address of artists contract
 * @param artistId - wallet address of artist
 * @param signatureData - album signature data
 * @params returns promise resolving to transaction hash
 * */
export const updatePayoutAddressForTokenOrAlbum = async (
  crcAddress: `0x${string}`,
  artistId: `0x${string}`,
  signatureData: PayoutSignatureData,
) => {
  updateCRPayoutLogger(
    "green",
    "observe",
    "info",
    `updatePayoutAddressForTokenOrAlbum(crc=${crcAddress}, signature=${signatureData.signature}, signed_token_data=${signatureData.encoded_data})`,
  );
  const writeContractRequest = prepareUpdatePayoutAddressForTokenOrAlbum(
    crcAddress,
    artistId,
    signatureData,
  );

  const txHash = await executeWriteContractAndWait(
    artistId,
    writeContractRequest,
  );
  return txHash;
};
