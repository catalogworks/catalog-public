// Constants
import {
  ARTIST_NAME_MISSING,
  DB_ERROR,
  GET_CR_DETERMINISTIC_ADDRESS_FAILED,
} from "../../constants/jobErrors";

// Utils
import { getDeterministicCRAddress } from "./getDeterministicCRAddress";
import { getArtistNameForId } from "../../queries/getArtistName";
import { prepareDeployCRContractForUser } from "./prepareDeployCRContractForUser";
import { executeWriteContractAndWait } from "./executeAndWait";
import { doesCrContractExistOnSquidward } from "../../queries/getSquidwardCrContract";
import { CustomError } from "../jobs/jobErrors";

// Types
import type { Address } from "viem";
import type { SignatureData } from "../../queries/getTrackDataForId";
import type { SupportedChainId } from "../../types/chains";

export const prepareDeployCRContractAndCheckIfExists = async (
  artistId: `0x${string}`,
  signature: SignatureData,
  chainId: SupportedChainId,
  getDeterministicCRAddressHelper = getDeterministicCRAddress,
  doesCRCExist = doesCrContractExistOnSquidward,
  enableReferralRewards = true,
) => {
  const { contractConfiguration, writeContractRequest } =
    prepareDeployCRContractForUser(
      artistId,
      signature,
      chainId,
      enableReferralRewards,
    );

  let deterministicAddress: Address;
  try {
    deterministicAddress = await getDeterministicCRAddressHelper(
      contractConfiguration,
      chainId,
    );
  } catch (error) {
    console.error(error);
    throw new CustomError(
      GET_CR_DETERMINISTIC_ADDRESS_FAILED,
      "Failed to deterministically get CRC address ",
    );
  }

  try {
    if (
      await doesCRCExist(deterministicAddress.toLowerCase() as Address, chainId)
    ) {
      // we've already deployed this, so return so we can store it in `catalog-prod.cr_contracts`
      console.log("CRC already exists, skipping deployment");
      return {
        deterministicAddress,
        writeContractRequest: undefined,
      };
    }
  } catch (e) {
    throw new CustomError(
      DB_ERROR,
      "Failed to fetch squidward data for deployed CRCs",
    );
  }
  return {
    deterministicAddress,
    writeContractRequest,
  };
};
/**
 * Deploys a new, deterministically-addressed CRC for a userId, via the thirdweb/engine.
 * @param artistId - artist to deploy a CRC
 * @returns the deployed CRC address
 * @throws error if not successful
 * */
export const deployCRContractForUser = async (
  artistId: `0x${string}`,
  signature: SignatureData,
  chainId: SupportedChainId,
  enableReferralRewards: boolean,
): Promise<`0x${string}`> => {
  const { deterministicAddress, writeContractRequest } =
    await prepareDeployCRContractAndCheckIfExists(
      artistId,
      signature,
      chainId,
      getDeterministicCRAddress,
      doesCrContractExistOnSquidward,
      enableReferralRewards,
    );

  if (writeContractRequest) {
    await executeWriteContractAndWait(artistId, writeContractRequest);
  }

  return deterministicAddress;
};
