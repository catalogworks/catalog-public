import { describe, expect, it } from "bun:test";
import { getTracksToSetupOrEdit } from "../src/utils/engine/getTracksToSetupAndEdit";
import type { GetReleaseInfoResponse } from "../src/types/gql/queries/getReleaseInfo";

describe("getTracksToSetupOrEdit", () => {
  it("should return tracks with null nft_id as trackIdsToSetup", () => {
    const releaseInfo: GetReleaseInfoResponse["releases_by_pk"] = {
      title: "Test Album",
      chain_id: 84532,
      short_url: "test-album",
      private_url: "private-test-album",
      creator_id: "0x1234567890123456789012345678901234567890",
      album_id: null,
      price: 0.1,
      is_hidden_by_artist: false,
      tracks: [
        {
          track: {
            id: "track-1",
            nft_id: null,
            short_url: "track-1",
            slug: "track-1-slug",
            title: "Track 1",
            track_signatures: [],
          },
        },
        {
          track: {
            id: "track-2",
            nft_id: null,
            short_url: "track-2",
            slug: "track-2-slug",
            title: "Track 2",
            track_signatures: [],
          },
        },
      ],
    };

    const result = getTracksToSetupOrEdit(releaseInfo);

    expect(result.trackIdsToSetup).toEqual(["track-1", "track-2"]);
    expect(result.trackIdsToEdit).toEqual([]);
  });

  it("should return tracks with nft_id but no transaction_hash as trackIdsToEdit", () => {
    const releaseInfo: GetReleaseInfoResponse["releases_by_pk"] = {
      title: "Test Album",
      chain_id: 84532,
      short_url: "test-album",
      private_url: "private-test-album",
      creator_id: "0x1234567890123456789012345678901234567890",
      album_id: null,
      price: 0.1,
      is_hidden_by_artist: false,
      tracks: [
        {
          track: {
            id: "track-1",
            nft_id: "1",
            short_url: "track-1",
            slug: "track-1-slug",
            title: "Track 1",
            track_signatures: [{ transaction_hash: null }],
          },
        },
        {
          track: {
            id: "track-2",
            nft_id: "2",
            short_url: "track-2",
            slug: "track-2-slug",
            title: "Track 2",
            track_signatures: [{ transaction_hash: null }],
          },
        },
      ],
    };

    const result = getTracksToSetupOrEdit(releaseInfo);

    expect(result.trackIdsToSetup).toEqual([]);
    expect(result.trackIdsToEdit).toEqual(["track-1", "track-2"]);
  });

  it("should handle a mix of tracks to setup and tracks to edit", () => {
    const releaseInfo: GetReleaseInfoResponse["releases_by_pk"] = {
      title: "Test Album",
      chain_id: 84532,
      short_url: "test-album",
      private_url: "private-test-album",
      creator_id: "0x1234567890123456789012345678901234567890",
      album_id: null,
      price: 0.1,
      is_hidden_by_artist: false,
      tracks: [
        {
          track: {
            id: "track-setup-1",
            nft_id: null,
            short_url: "track-setup-1",
            slug: "track-setup-1-slug",
            title: "Track Setup 1",
            track_signatures: [],
          },
        },
        {
          track: {
            id: "track-edit-1",
            nft_id: "1",
            short_url: "track-edit-1",
            slug: "track-edit-1-slug",
            title: "Track Edit 1",
            track_signatures: [{ transaction_hash: null }],
          },
        },
        {
          track: {
            id: "track-setup-2",
            nft_id: null,
            short_url: "track-setup-2",
            slug: "track-setup-2-slug",
            title: "Track Setup 2",
            track_signatures: [],
          },
        },
      ],
    };

    const result = getTracksToSetupOrEdit(releaseInfo);

    expect(result.trackIdsToSetup).toEqual(["track-setup-1", "track-setup-2"]);
    expect(result.trackIdsToEdit).toEqual(["track-edit-1"]);
  });

  it("should exclude tracks that have both nft_id and transaction_hash", () => {
    const releaseInfo: GetReleaseInfoResponse["releases_by_pk"] = {
      title: "Test Album",
      chain_id: 84532,
      short_url: "test-album",
      private_url: "private-test-album",
      creator_id: "0x1234567890123456789012345678901234567890",
      album_id: null,
      price: 0.1,
      is_hidden_by_artist: false,
      tracks: [
        {
          track: {
            id: "track-setup-1",
            nft_id: null,
            short_url: "track-setup-1",
            slug: "track-setup-1-slug",
            title: "Track Setup 1",
            track_signatures: [],
          },
        },
        {
          track: {
            id: "track-complete-1",
            nft_id: "1",
            short_url: "track-complete-1",
            slug: "track-complete-1-slug",
            title: "Track Complete 1",
            track_signatures: [
              {
                transaction_hash:
                  "0x1234567890123456789012345678901234567890123456789012345678901234",
              },
            ],
          },
        },
        {
          track: {
            id: "track-edit-1",
            nft_id: "2",
            short_url: "track-edit-1",
            slug: "track-edit-1-slug",
            title: "Track Edit 1",
            track_signatures: [{ transaction_hash: null }],
          },
        },
      ],
    };

    const result = getTracksToSetupOrEdit(releaseInfo);

    expect(result.trackIdsToSetup).toEqual(["track-setup-1"]);
    expect(result.trackIdsToEdit).toEqual(["track-edit-1"]);
  });

  it("should handle empty tracks array", () => {
    const releaseInfo: GetReleaseInfoResponse["releases_by_pk"] = {
      title: "Test Album",
      chain_id: 84532,
      short_url: "test-album",
      private_url: "private-test-album",
      creator_id: "0x1234567890123456789012345678901234567890",
      album_id: null,
      price: 0.1,
      is_hidden_by_artist: false,
      tracks: [],
    };

    const result = getTracksToSetupOrEdit(releaseInfo);

    expect(result.trackIdsToSetup).toEqual([]);
    expect(result.trackIdsToEdit).toEqual([]);
  });

  it("should handle tracks with empty track_signatures array", () => {
    const releaseInfo: GetReleaseInfoResponse["releases_by_pk"] = {
      title: "Test Album",
      chain_id: 84532,
      short_url: "test-album",
      private_url: "private-test-album",
      creator_id: "0x1234567890123456789012345678901234567890",
      album_id: null,
      price: 0.1,
      is_hidden_by_artist: false,
      tracks: [
        {
          track: {
            id: "track-1",
            nft_id: "1",
            short_url: "track-1",
            slug: "track-1-slug",
            title: "Track 1",
            track_signatures: [],
          },
        },
      ],
    };

    const result = getTracksToSetupOrEdit(releaseInfo);

    // Track with nft_id but empty track_signatures should be in trackIdsToEdit
    // because track_signatures[0]?.transaction_hash will be undefined (falsy)
    expect(result.trackIdsToSetup).toEqual([]);
    expect(result.trackIdsToEdit).toEqual(["track-1"]);
  });

  it("should handle multiple tracks with various states", () => {
    const releaseInfo: GetReleaseInfoResponse["releases_by_pk"] = {
      title: "Test Album",
      chain_id: 84532,
      short_url: "test-album",
      private_url: "private-test-album",
      creator_id: "0x1234567890123456789012345678901234567890",
      album_id: "album-123",
      price: 0.1,
      is_hidden_by_artist: false,
      tracks: [
        {
          track: {
            id: "new-track-1",
            nft_id: null,
            short_url: "new-track-1",
            slug: "new-track-1-slug",
            title: "New Track 1",
            track_signatures: [],
          },
        },
        {
          track: {
            id: "new-track-2",
            nft_id: null,
            short_url: "new-track-2",
            slug: "new-track-2-slug",
            title: "New Track 2",
            track_signatures: [],
          },
        },
        {
          track: {
            id: "pending-track-1",
            nft_id: "10",
            short_url: "pending-track-1",
            slug: "pending-track-1-slug",
            title: "Pending Track 1",
            track_signatures: [{ transaction_hash: null }],
          },
        },
        {
          track: {
            id: "pending-track-2",
            nft_id: "11",
            short_url: "pending-track-2",
            slug: "pending-track-2-slug",
            title: "Pending Track 2",
            track_signatures: [],
          },
        },
        {
          track: {
            id: "complete-track-1",
            nft_id: "20",
            short_url: "complete-track-1",
            slug: "complete-track-1-slug",
            title: "Complete Track 1",
            track_signatures: [
              {
                transaction_hash:
                  "0xabcdefabcdefabcdefabcdefabcdefabcdefabcdefabcdefabcdefabcdefabcd",
              },
            ],
          },
        },
        {
          track: {
            id: "complete-track-2",
            nft_id: "21",
            short_url: "complete-track-2",
            slug: "complete-track-2-slug",
            title: "Complete Track 2",
            track_signatures: [
              {
                transaction_hash:
                  "0x1111111111111111111111111111111111111111111111111111111111111111",
              },
            ],
          },
        },
      ],
    };

    const result = getTracksToSetupOrEdit(releaseInfo);

    expect(result.trackIdsToSetup).toEqual(["new-track-1", "new-track-2"]);
    expect(result.trackIdsToEdit).toEqual([
      "pending-track-1",
      "pending-track-2",
    ]);
  });
});
