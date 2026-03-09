import { encodeFunctionData, getAddress } from "viem";
import { decodeCR1155TokenConfig } from "./decode";
import type { GetReleaseInfoWithSignaturesResponse } from "../../types/gql/queries/getReleaseInfo";
import type { SignatureData } from "../../queries/getTrackDataForId";
import type { CRCState } from "../../queries/getCurrentTokenIdForCRC";

const abiItem = {
  type: "function",
  name: "setTokenMintConfiguration",
  inputs: [
    {
      name: "_tokenId",
      type: "uint256",
      internalType: "uint256",
    },
    {
      name: "_config",
      type: "tuple",
      internalType: "struct ICRMintController.MintConfiguration",
      components: [
        {
          name: "pricePerToken",
          type: "uint96",
          internalType: "uint96",
        },
        {
          name: "fundsRecipient",
          type: "address",
          internalType: "address",
        },
      ],
    },
  ],
  outputs: [],
  stateMutability: "nonpayable",
};

export interface MintConfiguration {
  pricePerToken: bigint;
  fundsRecipient: `0x${string}`;
}

export const decodeTokenMintConfiguration = (
  signedTokenData: `0x${string}`,
) => {
  const decoded = decodeCR1155TokenConfig(signedTokenData);

  const mintConfiguration: MintConfiguration = {
    pricePerToken: decoded.tokenPrice,
    fundsRecipient: decoded.artistPayoutAddress,
  };

  return mintConfiguration;
};

export const encodeSetTokenMintConfigurationAsMulticall = (
  tokenId: bigint,
  mintConfiguration: MintConfiguration,
) => {
  const callData = encodeFunctionData({
    functionName: "setTokenMintConfiguration",
    args: [tokenId, mintConfiguration],
    abi: [abiItem],
  });

  return callData;
};

export const encodeTrackEditsAsMulticalls = (
  tracksToEdit: GetReleaseInfoWithSignaturesResponse["releases_by_pk"]["tracks"],
  crcState?: CRCState,
  releaseId?: string,
) => {
  const multicalls: `0x${string}`[] = [];
  const mintConfigurations: MintConfiguration[] = [];
  for (const trackToEdit of tracksToEdit) {
    const { nft_id } = trackToEdit.track;
    if (nft_id) {
      const { signed_token_data } = trackToEdit.track.track_signatures[0];
      const release = crcState?.releases.find((x) => x.id === releaseId);
      const track = release?.tracks.find(
        (x) => x.track.id === trackToEdit.track.id,
      );

      const mintConfiguration = decodeTokenMintConfiguration(signed_token_data);

      // if a payout address is present in the track (from the db), use (in case the signature is stale)
      if (track?.track.payout_address) {
        mintConfiguration.fundsRecipient = getAddress(
          track.track.payout_address,
        );
      }

      mintConfigurations.push(mintConfiguration);

      const multicall = encodeSetTokenMintConfigurationAsMulticall(
        BigInt(nft_id),
        mintConfiguration,
      );
      multicalls.push(multicall);
    }
  }

  return {
    multicalls,
    mintConfigurations,
  };
};

export const encodeTokenEditAsMulticall = (
  tokenId: bigint,
  trackSignature: SignatureData,
) => {
  const { signed_token_data } = trackSignature;
  const mintConfiguration = decodeTokenMintConfiguration(signed_token_data);
  return encodeSetTokenMintConfigurationAsMulticall(tokenId, mintConfiguration);
};
