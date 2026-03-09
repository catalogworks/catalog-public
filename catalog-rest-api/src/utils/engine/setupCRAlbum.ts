import type { Log } from "viem";
import { updateAlbumConfigurationTxHash } from "../../mutations/updateAlbumConfigurationTxHash";
import type { QueryArgs } from "../makeGqlRequest";
import { extractAlbumIdFromMintConfiguration } from "./getLogsForTransaction";
import type { SupportedChainId } from "../../types/chains";
import type { AlbumMintConfiguration } from "./albumMintConfiguration";

export const updateAlbumIdFromLogs = async (
  txHash: `0x${string}`,
  releaseId: string,
  crcAddress: `0x${string}`,
  logs: Log[],
  queryArgs: QueryArgs,
  chainId: SupportedChainId,
) => {
  for (const log of logs) {
    try {
      const albumId = extractAlbumIdFromMintConfiguration(log);

      // save txHash to db
      await updateAlbumConfigurationTxHash(
        releaseId,
        txHash,
        albumId.toString(),
        crcAddress,
        chainId,
        queryArgs,
      );
      return albumId.toString();
    } catch (e) {
      // unmatched logs throw an error, that we skip
    }
  }
};
