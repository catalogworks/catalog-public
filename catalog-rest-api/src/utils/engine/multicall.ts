import { encodeFunctionData, parseAbiItem } from "viem";
import type { CR1155TokenConfig } from "./decode";
import {
  prepareContractWriteForEngine,
  type ContractWriteRequest,
} from "./sendTransaction";
import { getCR1155FunctionDataForEngine } from "@catalogworks/cdk-viem/crutils";
import { executeWriteContractAndWait } from "./executeAndWait";
import type { SupportedChainId } from "../../types/chains";

export const prepareMulticall = (
  crContractAddress: `0x${string}`,
  chainId: SupportedChainId,
  multicalls: `0x${string}`[],
): ContractWriteRequest => {
  const functionData = getCR1155FunctionDataForEngine("multicall", [
    multicalls,
  ]);

  return prepareContractWriteForEngine(
    crContractAddress,
    functionData,
    chainId,
  );
};

export const multicall = async (
  crContractAddress: `0x${string}`,
  chainId: SupportedChainId,
  multicalls: `0x${string}`[],
) => {
  console.log("calling multicall with crc=%s", crContractAddress, multicalls);
  const writeContractRequest = prepareMulticall(
    crContractAddress,
    chainId,
    multicalls,
  );

  return await executeWriteContractAndWait(
    crContractAddress,
    writeContractRequest,
  );
};

export const encodeCR1155TokenConfigsForMulticall = (
  configs: CR1155TokenConfig[],
): `0x${string}`[] => {
  // ABI for the setupToken function
  const setupTokenAbi = parseAbiItem(
    "function setupToken((address artist, address artistPayoutAddress, bytes32 contentHash, string uri, uint256 tokenPrice) _input) payable returns (uint256 tokenId)",
  );

  // Encode each config for multicall
  return configs.map((config) => {
    return encodeFunctionData({
      abi: [setupTokenAbi],
      functionName: "setupToken",
      args: [config],
    });
  });
};

export const encodeCR1155AlbumConfigForMulticall = (
  encodedData: `0x${string}`,
  signature: `0x${string}`,
  signer: `0x${string}`,
): `0x${string}` => {
  // ABI for the setAlbumNintConfiguration function
  const setupAlbumAbi = parseAbiItem(
    "function setAlbumMintConfiguration(bytes _data, bytes _signature, address _signer) returns (uint256 albumId)",
  );

  // Encode each config for multicall
  return encodeFunctionData({
    abi: [setupAlbumAbi],
    functionName: "setAlbumMintConfiguration",
    args: [encodedData, signature, signer],
  });
};
