import {
  updateTrackTokenIds,
  type UpdateTrackTokenId,
} from "../../mutations/updateTrackTokenIds";
import { type Log } from "viem";
import {
  type CRCState,
  type CRCTrackData,
} from "../../queries/getCurrentTokenIdForCRC";
import { extractTokenIdFromMintConfiguration } from "./getLogsForTransaction";
import type { GetReleaseInfoWithSignaturesResponse } from "../../types/gql/queries/getReleaseInfo";
import { updateTrackSignatureTxHash } from "../../mutations/updateTrackSignatureTxHash";
import {
  toUpdateTrackTokenId,
  type TrackNeedingSetup,
} from "./toUpdateTrackTokenId";

/**
 * Converts the logs from the multicall transaction into (track, tokenId) data that can be used in a mutation
 * @param conflictingTracks - tracks that were setup in the multicall
 * @params crc - contract address for artist's crc
 * @params logs - list of logs for athe multicall transaction
 * @returns data that can be used in mutation to update the tokenIds for the tracks
 * */
export const convertMulticallLogsToMutation = (
  tracks: TrackNeedingSetup["track"][],
  crc: `0x${string}`,
  logs: Log[],
): UpdateTrackTokenId[] => {
  const tokenIds: bigint[] = [];
  for (const log of logs) {
    try {
      const decoded = extractTokenIdFromMintConfiguration(log);
      tokenIds.push(decoded);
    } catch (e) {
      // we skip logs that don't match the abi we are parsing for (throwing the error being caught here)
      // TODO - be more direct about this
      continue;
    }
  }

  const updates: UpdateTrackTokenId[] = [];
  for (let i = 0; i < tokenIds.length; i++) {
    if (tracks[i]) {
      updates.push(toUpdateTrackTokenId(tracks[i], crc, tokenIds[i]));
    }
  }
  return updates;
};

const getTracksFromCRCState = (
  crcState: CRCState,
  editedTracks: GetReleaseInfoWithSignaturesResponse["releases_by_pk"]["tracks"],
) => {
  const tracks: TrackNeedingSetup["track"][] = [];
  for (const release of crcState.releases) {
    for (const { track } of release.tracks) {
      if (editedTracks.some((x) => x.track.id === track.id)) {
        tracks.push(track);
      }
    }
  }
  return tracks;
};

export const updateTokenIdsFromLogs = async (
  crcState: CRCState,
  newTracks: TrackNeedingSetup[],
  editedTracks: GetReleaseInfoWithSignaturesResponse["releases_by_pk"]["tracks"],
  crc: `0x${string}`,
  logs: Log[],
) => {
  const updates = convertMulticallLogsToMutation(
    [
      ...newTracks.map((x) => x.track),
      ...getTracksFromCRCState(crcState, editedTracks),
    ],
    crc,
    logs,
  );
  await updateTrackTokenIds(updates);
};

export type TrackSignature = CRCTrackData["track_signatures"][0] & {
  track_id: string;
};

export const collectAndStoreTrackSignatureTransactionHash = async (
  trackIds: string[],
  crcState: CRCState,
  txHash: `0x${string}`,
) => {
  const signatures: TrackSignature[] = [];
  for (const release of crcState.releases) {
    for (const { track } of release.tracks) {
      if (trackIds.includes(track.id)) {
        const sig = track.track_signatures[0];
        if (sig) {
          signatures.push({
            ...sig,
            track_id: track.id,
            transaction_hash: txHash,
          });
        }
      }
    }
  }

  await updateTrackSignatureTxHash(signatures);
};
