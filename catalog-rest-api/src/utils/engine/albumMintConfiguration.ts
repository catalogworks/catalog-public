import { numberToUSDCAmount } from "@catalogworks/cdk-viem/utils";
import { getFullReleaseInfoWithSignatures } from "../../queries/getReleaseInfo";
import type { GetReleaseInfoWithSignaturesResponse } from "../../types/gql/queries/getReleaseInfo";
import { encodeFunctionData, parseAbiItem, type Address } from "viem";

export interface AlbumMintConfiguration {
  tokenIds: bigint[];
  fundsRecipient: `0x${string}`;
  albumPrice: bigint;
}

export const predictTokenIds = (
  releaseInfo: GetReleaseInfoWithSignaturesResponse,
): number[] => {
  const tokenIds: number[] = [];
  const currentOnchainTokenId =
    releaseInfo.squidward_.cr_token_aggregate.aggregate.max.token_index ?? 0;
  let nextPredictedTokenId = currentOnchainTokenId + 1;
  for (const { track } of releaseInfo.releases_by_pk.tracks) {
    if (track.nft_id) {
      // existing tokenIds are used as is
      tokenIds.push(Number.parseInt(track.nft_id));
    } else {
      // new tracks have their tokenIds incremented from the last observed on-chain tokenId
      tokenIds.push(nextPredictedTokenId++);
    }
  }
  return tokenIds;
};

export const encodeCR1155AlbumConfigForMulticall = (
  config: AlbumMintConfiguration,
): `0x${string}` => {
  // ABI for the setAlbumMintConfiguration function
  const abiItem = parseAbiItem(
    "function setAlbumMintConfiguration((uint96,address,uint256[])) external returns (uint256)",
  );

  // Encode the function call
  return encodeFunctionData({
    abi: [abiItem],
    functionName: "setAlbumMintConfiguration",
    args: [[config.albumPrice, config.fundsRecipient, config.tokenIds]],
  });
};

export const constructSetupCRAlbumData = (
  releaseInfo: GetReleaseInfoWithSignaturesResponse,
) => {
  const tokenIds = predictTokenIds(releaseInfo);

  const { payout_address, price } = releaseInfo.releases_by_pk;
  return {
    tokenIds: tokenIds.map((x) => BigInt(x)),
    fundsRecipient: payout_address,
    albumPrice: numberToUSDCAmount(price),
  };
};

export const getSetupCRAlbumData = async (
  releaseId: string,
  crcAddress: Address,
): Promise<AlbumMintConfiguration> => {
  const releaseInfo = await getFullReleaseInfoWithSignatures(
    releaseId,
    crcAddress,
    undefined,
    true,
  );
  return constructSetupCRAlbumData(releaseInfo);
};
