/**
 * Core functionality for correcting split data
 */

import type { Address } from "viem";
import type { SplitConfig, SplitsCreation } from "../src/types/splits";
import type { SupportedChainId } from "../src/types/chains";
import type { GetReleaseInfoWithSignaturesResponse } from "../src/types/gql/queries/getReleaseInfo";
import type { PreparedOnchainTransactions, UserMigration } from "./types";
import {
  generateSalt,
  determineSplitAddress,
  generateSplitArgs,
} from "./utils";

import { constructSetupCRAlbumData } from "../src/utils/engine/albumMintConfiguration";
import { getFullReleaseInfoWithSignatures } from "../src/queries/getReleaseInfo";
import { getCRCStateForArtist } from "../src/queries/getCurrentTokenIdForCRC";
import { prepareSetupCRAlbumMulticalls } from "../src/utils/engine/prepareSetupCRAlbumMulticalls";
import { deploySplitsIfNeeded } from "../src/utils/engine/deploySplits";
import { multicall } from "../src/utils/engine/multicall";
import { getLogsForTransaction } from "../src/utils/engine/getLogsForTransaction";
import {
  collectAndStoreTrackSignatureTransactionHash,
  updateTokenIdsFromLogs,
} from "../src/utils/engine/updateTokenIdsFromLogs";
import { updateAlbumIdFromLogs } from "../src/utils/engine/setupCRAlbum";
import { CustomError } from "../src/utils/jobs/jobErrors";
import { FAILED_TO_DECODE_LOGS } from "../src/constants/jobErrors";

/**
 * Creates a corrected split creation entry using the user migration mapping
 * @param chainId The blockchain chain ID
 * @param splitCreation Original split creation data
 * @param userMigration Mapping from old to new user IDs
 * @returns Corrected split creation data with updated addresses
 */
export const constructCorrectedSplitCreation = async (
  chainId: number,
  splitCreation: SplitsCreation,
  userMigration: UserMigration,
): Promise<SplitsCreation> => {
  // Replace any recipient addresses that are in the migration map
  const correctedRecipients: Address[] = splitCreation.split.recipients.map(
    (x) =>
      x.toLowerCase() in userMigration
        ? userMigration[x.toLowerCase() as Address]
        : (x as Address),
  );

  // Create new split config with corrected recipients
  const newSplit: SplitConfig = {
    ...splitCreation.split,
    recipients: correctedRecipients,
  };

  // Generate new salt for deterministic address
  const salt = generateSalt();
  const splitV2Config = generateSplitArgs(splitCreation.owner, newSplit, salt);

  // Determine the new split address based on corrected config
  const payoutAddress = await determineSplitAddress(chainId, splitV2Config);

  // Return the updated split creation with new address
  return {
    ...splitCreation,
    salt,
    split: newSplit,
    split_address: payoutAddress as Address,
    transaction_hash: null,
  };
};

/**
 * Prepares on-chain transactions needed to update split addresses
 * @param existingAlbumId Album ID if exists
 * @param chainId Blockchain chain ID
 * @param trackIdsToEdit Track IDs that need to be edited
 * @param trackIdToPayout Mapping of track IDs to their new payout addresses
 * @param creatorId Creator's address
 * @param existingContractAddress Existing contract address
 * @param releaseId Release ID
 * @param newSplitCreation New split creation data
 */
export const prepareOnchainTransactions = async (
  existingAlbumId: string | null,
  chainId: SupportedChainId,
  trackIdsToEdit: string[],
  trackIdToPayout: { [trackId: string]: Address },
  creatorId: `0x${string}`,
  existingContractAddress: `0x${string}`,
  releaseId: string,
  newSplitCreation: SplitsCreation,
  payoutAddresses: Address[],
): Promise<PreparedOnchainTransactions> => {
  console.log("album id=", existingAlbumId);
  const trackIdsToSetup: string[] = [];

  // If there's no album ID, we need to set up all tracks individually instead of edit them
  if (existingAlbumId === null) {
    trackIdsToSetup.push(...trackIdsToEdit);
    trackIdsToEdit.length = 0;
  }

  // Fetch current contract state for the artist
  const crcState = await getCRCStateForArtist(
    creatorId,
    existingContractAddress,
  );

  // Update payout addresses in the contract state
  for (const release of crcState.releases) {
    for (const track of release.tracks) {
      if (trackIdsToEdit.includes(track.track.id)) {
        track.track.payout_address = trackIdToPayout[track.track.id];
        console.log("setting payout address=", track.track.payout_address);
      }
      if (trackIdsToSetup.includes(track.track.id)) {
        track.track.payout_address = trackIdToPayout[track.track.id];
        console.log("setting payout address=", track.track.payout_address);
      }
    }
  }

  const isEditingOnchainAlbum = !!existingAlbumId;

  // Get full release info including signatures
  const releaseInfo = await getFullReleaseInfoWithSignatures(
    releaseId,
    existingContractAddress,
    undefined,
    true,
  );

  // Update the release payout address
  releaseInfo.releases_by_pk.payout_address = newSplitCreation.split_address;
  const albumMintConfiguration = constructSetupCRAlbumData(releaseInfo);

  // Collect all tracks that need to be edited
  const edits: GetReleaseInfoWithSignaturesResponse["releases_by_pk"]["tracks"] =
    [];
  for (const release of crcState.releases) {
    for (const track of release.tracks) {
      if (trackIdsToEdit.includes(track.track.id)) {
        edits.push(track);
      }
    }
  }

  // Prepare multicalls for setting up/updating the album and tracks
  const { multicalls, tracksToSetup } = prepareSetupCRAlbumMulticalls(
    crcState,
    trackIdsToSetup,
    albumMintConfiguration,
    edits,
    releaseId,
  );

  // Return the multicalls data for execution (would be implemented in the actual transaction execution)
  return {
    releaseId,
    multicalls,
    tracksToSetup,
    crcState,
    payoutAddresses,
    edits,
    trackIdsToSetup,
    trackIdsToEdit,
    existingContractAddress,
    creatorId,
    chainId,
  };
};

/**
 * Taken from prepareSetupCRAlbumMulticalls
 *
 * Deploys any splits needed and executes the multicalls necessary to setup the album / tracks with the correct data
 * Parses the logs to fetch new album_id / token_id and any transaction hashes needed
 * */
export const executeBackfillTransaction = async ({
  releaseId,
  crcState,
  edits,
  trackIdsToSetup,
  trackIdsToEdit,
  existingContractAddress,
  creatorId,
  chainId,
  multicalls,
  tracksToSetup,
  payoutAddresses,
}: PreparedOnchainTransactions) => {
  console.log("deploying splits");
  await deploySplitsIfNeeded(creatorId, chainId, payoutAddresses);
  console.log("finished deploying splits...");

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

    // stores the transction hash in each track signature row for the release
    await collectAndStoreTrackSignatureTransactionHash(
      [...trackIdsToSetup, ...trackIdsToEdit],
      crcState,
      txHash,
    );

    // parse albumId generated from transaction, updating the db
    // appends release.release_album_ids w/ the newly parsed album_id added to history
    // sets release.album_id -> newly parsed album_id
    // sets transaction_hash of album_mint_configurations (marking it as executed / up-to-date)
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
};
