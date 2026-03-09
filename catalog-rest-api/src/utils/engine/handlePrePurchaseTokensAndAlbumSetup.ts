// Constants
import { FAILED_TO_DECODE_LOGS } from "../../constants/jobErrors";

// Types
import type { GetReleaseInfoWithSignaturesResponse } from "../../types/gql/queries/getReleaseInfo";
import { CustomError } from "../jobs/jobErrors";

// Utils
import { getCRCStateForArtist } from "../../queries/getCurrentTokenIdForCRC";
import {
  updateTokenIdsFromLogs,
  collectAndStoreTrackSignatureTransactionHash,
} from "./updateTokenIdsFromLogs";
import { multicall } from "./multicall";
import { getLogsForTransaction } from "./getLogsForTransaction";
import { prepareSetupCRAlbumMulticalls } from "./prepareSetupCRAlbumMulticalls";
import { getSetupCRAlbumData } from "./albumMintConfiguration";
import { getAlbumMintConfiguration } from "../../queries/getAlbumMintConfiguration";
import { deploySplitsIfNeeded } from "./deploySplits";
import { updateAlbumIdFromLogs } from "./setupCRAlbum";
import type { SupportedChainId } from "../../types/chains";

export const handlePrePurchaseTokensAndAlbumSetup = async (
  existingAlbumId: string | null,
  chainId: SupportedChainId,
  trackIdsToSetup: string[],
  trackIdsToEdit: string[],
  creatorId: `0x${string}`,
  existingContractAddress: `0x${string}`,
  releaseId: string,
) => {
  // fetch state needed to prepare multicalls
  const crcState = await getCRCStateForArtist(
    creatorId,
    existingContractAddress,
  );
  const albumSignature = await getAlbumMintConfiguration(releaseId, {
    isAdmin: true,
  });

  // an album signature existing w/ a null transaction_id signifies a pending edit / setup
  const isEditingOnchainAlbum =
    existingAlbumId && albumSignature && !albumSignature?.transaction_id;

  const albumMintConfiguration = await getSetupCRAlbumData(
    releaseId,
    existingContractAddress,
  );

  const edits: GetReleaseInfoWithSignaturesResponse["releases_by_pk"]["tracks"] =
    [];
  for (const release of crcState.releases) {
    for (const track of release.tracks) {
      if (trackIdsToEdit.includes(track.track.id)) {
        edits.push(track);
      }
    }
  }
  const { multicalls, tracksToSetup, payoutAddresses } =
    prepareSetupCRAlbumMulticalls(
      crcState,
      trackIdsToSetup,
      isEditingOnchainAlbum || !existingAlbumId ? albumMintConfiguration : null,
      edits,
    );

  await deploySplitsIfNeeded(creatorId, chainId, payoutAddresses);

  if (multicalls.length > 0) {
    const txHash = await multicall(
      existingContractAddress,
      chainId,
      multicalls,
    );

    // parse tokenIds generated from transaction, updating the db
    const logs = await getLogsForTransaction(txHash, chainId);
    await updateTokenIdsFromLogs(
      crcState,
      tracksToSetup,
      edits,
      existingContractAddress,
      logs,
    );

    await collectAndStoreTrackSignatureTransactionHash(
      [...trackIdsToSetup, ...trackIdsToEdit],
      crcState,
      txHash,
    );

    if (!isEditingOnchainAlbum && existingAlbumId) {
      // unlikely case, because if theres an albumId we are editing
      return existingAlbumId;
    }

    // parse albumId generated from transaction, updating the db
    const parsedAlbumId = await updateAlbumIdFromLogs(
      txHash,
      releaseId,
      existingContractAddress,
      logs,
      {
        isAdmin: true,
      },
      chainId,
    );
    if (!parsedAlbumId) {
      throw new CustomError(
        FAILED_TO_DECODE_LOGS,
        "missing albumId from multicall logs",
      );
    }
    return parsedAlbumId;
  }

  if (!existingAlbumId) {
    throw new Error("yo");
  }

  return existingAlbumId;
};
