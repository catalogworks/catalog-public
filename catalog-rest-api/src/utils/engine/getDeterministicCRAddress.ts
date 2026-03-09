import { http, createPublicClient, type PublicClient } from "viem";
import { addresses } from "@catalogworks/cdk-viem/addresses";

import { baseSepolia, base } from "viem/chains";
import { CatalogReleaseFactory } from "@catalogworks/cdk-viem/catalogreleasefactory";
import type { DeployCRContractConfiguration } from "../../types/contract";
import type { SupportedChainId } from "../../types/chains";

export const getDeterministicCRAddress = async (
  {
    artistWalletId,
    signerWalletId,
    operatorWalletId,
    contractURI,
    contractName,
  }: DeployCRContractConfiguration,
  chainId: SupportedChainId,
): Promise<`0x${string}`> => {
  const provider = createPublicClient({
    chain: chainId === baseSepolia.id ? baseSepolia : base,
    transport: http(),
  });

  const factory = new CatalogReleaseFactory(
    provider as PublicClient,
    chainId,
    chainId == baseSepolia.id
      ? addresses.base_sepolia.catalogReleaseFactory
      : addresses.base.catalogReleaseFactory,
  );

  console.log(
    "getDeterministicTokenContractAddress",
    artistWalletId,
    operatorWalletId,
    contractURI,
    contractName,
    signerWalletId,
  );
  return await factory.getDeterministicTokenContractAddress(
    artistWalletId,
    operatorWalletId,
    contractURI,
    contractName,
    signerWalletId,
  );
};
