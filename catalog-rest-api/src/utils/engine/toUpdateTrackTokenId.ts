import type { UpdateTrackTokenId } from "../../mutations/updateTrackTokenIds";
import type { CRCTrackData } from "../../queries/getCurrentTokenIdForCRC";
import type { CR1155TokenConfig } from "./decode";

export interface TrackNeedingSetup {
  track: CRCTrackData;
  tokenConfig: CR1155TokenConfig;
}

export const toUpdateTrackTokenId = (
  conflictingTrack: TrackNeedingSetup["track"],
  crc: `0x${string}`,
  tokenId: bigint,
): UpdateTrackTokenId => {
  const {
    id,
    artist_id,
    artist_fee,
    title,
    duration,
    slug,
    short_url,
    arweave_tx_id_artwork,
    arweave_tx_id_lossless_audio,
    ipfs_hash_audio,
    arweave_tx_id_compressed_audio,
    arweave_tx_id_metadata,
    mime_type,
    version,
    chain_id,
    payout_address,
  } = conflictingTrack;

  return {
    nft_id: tokenId.toString(),
    contract_address: crc,
    id,
    artist_id,
    artist_fee,
    title,
    duration,
    slug,
    short_url,
    ipfs_hash_audio,
    arweave_tx_id_artwork,
    arweave_tx_id_lossless_audio,
    arweave_tx_id_compressed_audio,
    arweave_tx_id_metadata,
    mime_type,
    version,
    chain_id,
    payout_address,
  };
};
