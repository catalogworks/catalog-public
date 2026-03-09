import { describe, expect, it } from "bun:test";
import type { CRCTrackData } from "../src/queries/getCurrentTokenIdForCRC";
import { toUpdateTrackTokenId } from "../src/utils/engine/toUpdateTrackTokenId";
import type { UpdateTrackTokenId } from "../src/mutations/updateTrackTokenIds";

describe("toUpdateTrackTokenId", async () => {
  it("should properly copy crc track with filebase audio into update params", () => {
    const testTrackFilebase: CRCTrackData = {
      nft_id: null,
      contract_address: "0xcontract",
      nft_content_hash: "0xhash",
      id: "idx",
      artist_id: "artist_id",
      artist_fee: 4,
      title: "title",
      duration: 1,
      ipfs_hash_audio: "ipfs_hash",
      slug: "sluggy",
      short_url: "urly",
      arweave_tx_id_artwork: "ortwork",
      arweave_tx_id_lossless_audio: null,
      arweave_tx_id_compressed_audio: "ar://auddio",
      price: 20,
      arweave_tx_id_metadata: "0xmeta",
      mime_type: "image",
      version: "catalog-20220222",
      chain_id: 20,
      payout_address: "0x3",
      track_signatures: [],
    };

    const crc = "0xcontract";
    const actualResults = toUpdateTrackTokenId(
      testTrackFilebase,
      crc,
      BigInt(3),
    );

    const expectedResults: UpdateTrackTokenId = {
      nft_id: "3",
      contract_address: "0xcontract",
      id: "idx",
      artist_id: "artist_id",
      artist_fee: 4,
      title: "title",
      duration: 1,
      slug: "sluggy",
      short_url: "urly",
      ipfs_hash_audio: "ipfs_hash",
      arweave_tx_id_artwork: "ortwork",
      arweave_tx_id_lossless_audio: null,
      arweave_tx_id_compressed_audio: "ar://auddio",
      arweave_tx_id_metadata: "0xmeta",
      mime_type: "image",
      version: "catalog-20220222",
      chain_id: 20,
      payout_address: "0x3",
    };

    expect(actualResults).toEqual(expectedResults);
  });

  it("should properly copy crc track with arweave lossless audio into update params", () => {
    const testTrackFilebase: CRCTrackData = {
      nft_id: null,
      contract_address: "0xcontract",
      nft_content_hash: "0xhash",
      id: "idx",
      artist_id: "artist_id",
      artist_fee: 4,
      title: "title",
      duration: 1,
      ipfs_hash_audio: null,
      slug: "sluggy",
      short_url: "urly",
      arweave_tx_id_artwork: "ortwork",
      arweave_tx_id_lossless_audio: "ar://arweave_tx_id",
      arweave_tx_id_compressed_audio: "ar://auddio",
      price: 20,
      arweave_tx_id_metadata: "0xmeta",
      mime_type: "image",
      version: "catalog-20220222",
      chain_id: 20,
      payout_address: "0x3",
      track_signatures: [],
    };

    const crc = "0xcontract";
    const actualResults = toUpdateTrackTokenId(
      testTrackFilebase,
      crc,
      BigInt(3),
    );

    const expectedResults: UpdateTrackTokenId = {
      nft_id: "3",
      contract_address: "0xcontract",
      id: "idx",
      artist_id: "artist_id",
      artist_fee: 4,
      title: "title",
      duration: 1,
      slug: "sluggy",
      short_url: "urly",
      ipfs_hash_audio: null,
      arweave_tx_id_artwork: "ortwork",
      arweave_tx_id_lossless_audio: "ar://arweave_tx_id",
      arweave_tx_id_compressed_audio: "ar://auddio",
      arweave_tx_id_metadata: "0xmeta",
      mime_type: "image",
      version: "catalog-20220222",
      chain_id: 20,
      payout_address: "0x3",
    };

    expect(actualResults).toEqual(expectedResults);
  });
});
