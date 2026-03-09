// Constants
import { addresses } from "@catalogworks/cdk-viem/addresses";
import { baseSepolia } from "viem/chains";

// Types
import type { DeployCRContractConfiguration } from "../../types/contract";
import { decodeCR1155SetupConfig } from "./decodeCR1155SetupConfig";

// Utils
import {
  getCR1155EncodedFunctionCall,
  getCRFactoryFunctionDataForEngine,
} from "@catalogworks/cdk-viem/crutils";
import {
  type ContractWriteRequest,
  prepareContractWriteForEngine,
} from "./sendTransaction";
import type { SignatureData } from "../../queries/getTrackDataForId";
import type { SupportedChainId } from "../../types/chains";

export interface PreparedDeployCRContractRequest {
  writeContractRequest: ContractWriteRequest;
  contractConfiguration: DeployCRContractConfiguration;
}

const AUTH_SCOPE_MANAGER = 4n; // 1 << 2

/**
 * Prepares a request to deploy a CRC for an artist
 * @params artistId - artistId to deploy for
 * @params artistName - name of artist to deploy for
 * */
export const prepareDeployCRContractForUser = (
  artistId: `0x${string}`,
  signatureData: SignatureData,
  chainId: SupportedChainId,
  enableReferralRewards: boolean,
): PreparedDeployCRContractRequest => {
  // note: some of the signed_token_data is in the form {data: signed_token_data}
  const signedTokenData = signatureData.signed_token_data;

  const contractConfiguration = decodeCR1155SetupConfig(signedTokenData);
  const {
    contractURI,
    operator: operatorWalletId,
    name: contractName,
  } = contractConfiguration;

  // grant contract-wide scope to our backend wallet, in order to setup tokens on artists' behalf
  const call = getCR1155EncodedFunctionCall("setContractAuthScope", [
    process.env.THIRDWEB_BACKEND_WALLET as `0x${string}`,
    AUTH_SCOPE_MANAGER,
  ]);

  // enable referral rewards by default
  const referralCall = getCR1155EncodedFunctionCall("setReferralReward", [
    true,
  ]);

  const functionData = getCRFactoryFunctionDataForEngine(
    "deployReleaseContractWithCallsDeterministic",
    [
      artistId,
      operatorWalletId,
      contractURI,
      contractName,
      signedTokenData,
      signatureData.signature,
      enableReferralRewards ? [call, referralCall] : [call],
    ],
  );

  const factoryAddress =
    chainId === baseSepolia.id
      ? addresses.base_sepolia.catalogReleaseFactory
      : addresses.base.catalogReleaseFactory;

  return {
    contractConfiguration: {
      contractURI,
      operatorWalletId,
      contractName,
      artistWalletId: artistId,
      signerWalletId: process.env.THIRDWEB_BACKEND_WALLET as `0x${string}`,
    },
    writeContractRequest: prepareContractWriteForEngine(
      factoryAddress,
      functionData,
      chainId,
    ),
  };
};
