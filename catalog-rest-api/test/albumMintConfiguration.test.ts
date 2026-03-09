import { describe, expect, it } from "bun:test";
import {
  predictTokenIds,
  encodeCR1155AlbumConfigForMulticall,
  constructSetupCRAlbumData,
  type AlbumMintConfiguration,
} from "../src/utils/engine/albumMintConfiguration";
import type { GetReleaseInfoWithSignaturesResponse } from "../src/types/gql/queries/getReleaseInfo";
import { decodeFunctionData, parseAbiItem } from "viem";

describe("predictTokenIds", () => {
  it("should use existing nft_id for tracks that already have one", () => {
    const releaseInfo: GetReleaseInfoWithSignaturesResponse = {
      squidward_: {
        cr_token_aggregate: {
          aggregate: {
            max: {
              token_index: 5,
            },
          },
        },
      },
      releases_by_pk: {
        title: "Test Album",
        short_url: "test-album",
        creator_id: "0x1234567890123456789012345678901234567890",
        chain_id: 84532,
        album_id: null,
        price: 0.1,
        payout_address: "0x1234567890123456789012345678901234567890",
        is_hidden_by_artist: false,
        tracks: [
          {
            track: {
              id: "track-1",
              nft_id: "3",
              track_signatures: [],
            },
          },
          {
            track: {
              id: "track-2",
              nft_id: "4",
              track_signatures: [],
            },
          },
        ],
      },
    };

    const result = predictTokenIds(releaseInfo);

    expect(result).toEqual([3, 4]);
  });

  it("should predict new token ids for tracks without nft_id", () => {
    const releaseInfo: GetReleaseInfoWithSignaturesResponse = {
      squidward_: {
        cr_token_aggregate: {
          aggregate: {
            max: {
              token_index: 5,
            },
          },
        },
      },
      releases_by_pk: {
        title: "Test Album",
        short_url: "test-album",
        creator_id: "0x1234567890123456789012345678901234567890",
        chain_id: 84532,
        album_id: null,
        price: 0.1,
        payout_address: "0x1234567890123456789012345678901234567890",
        is_hidden_by_artist: false,
        tracks: [
          {
            track: {
              id: "track-1",
              nft_id: null,
              track_signatures: [],
            },
          },
          {
            track: {
              id: "track-2",
              nft_id: null,
              track_signatures: [],
            },
          },
        ],
      },
    };

    const result = predictTokenIds(releaseInfo);

    // Should start from token_index + 1 = 6
    expect(result).toEqual([6, 7]);
  });

  it("should handle mix of existing and new tracks", () => {
    const releaseInfo: GetReleaseInfoWithSignaturesResponse = {
      squidward_: {
        cr_token_aggregate: {
          aggregate: {
            max: {
              token_index: 10,
            },
          },
        },
      },
      releases_by_pk: {
        title: "Test Album",
        short_url: "test-album",
        creator_id: "0x1234567890123456789012345678901234567890",
        chain_id: 84532,
        album_id: null,
        price: 0.1,
        payout_address: "0x1234567890123456789012345678901234567890",
        is_hidden_by_artist: false,
        tracks: [
          {
            track: {
              id: "track-1",
              nft_id: "5",
              track_signatures: [],
            },
          },
          {
            track: {
              id: "track-2",
              nft_id: null,
              track_signatures: [],
            },
          },
          {
            track: {
              id: "track-3",
              nft_id: "8",
              track_signatures: [],
            },
          },
          {
            track: {
              id: "track-4",
              nft_id: null,
              track_signatures: [],
            },
          },
        ],
      },
    };

    const result = predictTokenIds(releaseInfo);

    // Existing: 5, 8; New: 11, 12 (starting from token_index + 1)
    expect(result).toEqual([5, 11, 8, 12]);
  });

  it("should start from 1 when token_index is null", () => {
    const releaseInfo: GetReleaseInfoWithSignaturesResponse = {
      squidward_: {
        cr_token_aggregate: {
          aggregate: {
            max: {
              token_index: null,
            },
          },
        },
      },
      releases_by_pk: {
        title: "Test Album",
        short_url: "test-album",
        creator_id: "0x1234567890123456789012345678901234567890",
        chain_id: 84532,
        album_id: null,
        price: 0.1,
        payout_address: "0x1234567890123456789012345678901234567890",
        is_hidden_by_artist: false,
        tracks: [
          {
            track: {
              id: "track-1",
              nft_id: null,
              track_signatures: [],
            },
          },
          {
            track: {
              id: "track-2",
              nft_id: null,
              track_signatures: [],
            },
          },
          {
            track: {
              id: "track-3",
              nft_id: null,
              track_signatures: [],
            },
          },
        ],
      },
    };

    const result = predictTokenIds(releaseInfo);

    // Should start from 1 when token_index is null (0 + 1)
    expect(result).toEqual([1, 2, 3]);
  });

  it("should handle empty tracks array", () => {
    const releaseInfo: GetReleaseInfoWithSignaturesResponse = {
      squidward_: {
        cr_token_aggregate: {
          aggregate: {
            max: {
              token_index: 10,
            },
          },
        },
      },
      releases_by_pk: {
        title: "Test Album",
        short_url: "test-album",
        creator_id: "0x1234567890123456789012345678901234567890",
        chain_id: 84532,
        album_id: null,
        price: 0.1,
        payout_address: "0x1234567890123456789012345678901234567890",
        is_hidden_by_artist: false,
        tracks: [],
      },
    };

    const result = predictTokenIds(releaseInfo);

    expect(result).toEqual([]);
  });

  it("should handle all tracks having existing nft_ids", () => {
    const releaseInfo: GetReleaseInfoWithSignaturesResponse = {
      squidward_: {
        cr_token_aggregate: {
          aggregate: {
            max: {
              token_index: 20,
            },
          },
        },
      },
      releases_by_pk: {
        title: "Test Album",
        short_url: "test-album",
        creator_id: "0x1234567890123456789012345678901234567890",
        chain_id: 84532,
        album_id: null,
        price: 0.1,
        payout_address: "0x1234567890123456789012345678901234567890",
        is_hidden_by_artist: false,
        tracks: [
          {
            track: {
              id: "track-1",
              nft_id: "1",
              track_signatures: [],
            },
          },
          {
            track: {
              id: "track-2",
              nft_id: "5",
              track_signatures: [],
            },
          },
          {
            track: {
              id: "track-3",
              nft_id: "15",
              track_signatures: [],
            },
          },
        ],
      },
    };

    const result = predictTokenIds(releaseInfo);

    expect(result).toEqual([1, 5, 15]);
  });

  it("should increment predicted token ids sequentially for multiple new tracks", () => {
    const releaseInfo: GetReleaseInfoWithSignaturesResponse = {
      squidward_: {
        cr_token_aggregate: {
          aggregate: {
            max: {
              token_index: 100,
            },
          },
        },
      },
      releases_by_pk: {
        title: "Test Album",
        short_url: "test-album",
        creator_id: "0x1234567890123456789012345678901234567890",
        chain_id: 84532,
        album_id: null,
        price: 0.1,
        payout_address: "0x1234567890123456789012345678901234567890",
        is_hidden_by_artist: false,
        tracks: [
          {
            track: {
              id: "track-1",
              nft_id: null,
              track_signatures: [],
            },
          },
          {
            track: {
              id: "track-2",
              nft_id: null,
              track_signatures: [],
            },
          },
          {
            track: {
              id: "track-3",
              nft_id: null,
              track_signatures: [],
            },
          },
          {
            track: {
              id: "track-4",
              nft_id: null,
              track_signatures: [],
            },
          },
          {
            track: {
              id: "track-5",
              nft_id: null,
              track_signatures: [],
            },
          },
        ],
      },
    };

    const result = predictTokenIds(releaseInfo);

    expect(result).toEqual([101, 102, 103, 104, 105]);
  });
});

describe("encodeCR1155AlbumConfigForMulticall", () => {
  it("should encode album mint configuration correctly", () => {
    const config: AlbumMintConfiguration = {
      tokenIds: [1n, 2n, 3n],
      fundsRecipient: "0x1234567890123456789012345678901234567890",
      albumPrice: 100000n,
    };

    const encodedData = encodeCR1155AlbumConfigForMulticall(config);

    // Verify it's a hex string
    expect(encodedData).toMatch(/^0x[0-9a-f]+$/);

    // Decode and verify the data
    const abiItem = parseAbiItem(
      "function setAlbumMintConfiguration((uint96,address,uint256[])) external returns (uint256)",
    );

    const decoded = decodeFunctionData({
      abi: [abiItem],
      data: encodedData,
    });

    expect(decoded.functionName).toBe("setAlbumMintConfiguration");
    expect(decoded.args).toEqual([
      [config.albumPrice, config.fundsRecipient, config.tokenIds],
    ]);
  });

  it("should handle single token id", () => {
    const config: AlbumMintConfiguration = {
      tokenIds: [42n],
      fundsRecipient: "0xABcdEFABcdEFabcdEfAbCdefabcdeFABcDEFabCD",
      albumPrice: 50000n,
    };

    const encodedData = encodeCR1155AlbumConfigForMulticall(config);

    const abiItem = parseAbiItem(
      "function setAlbumMintConfiguration((uint96,address,uint256[])) external returns (uint256)",
    );

    const decoded = decodeFunctionData({
      abi: [abiItem],
      data: encodedData,
    });

    expect(decoded.args).toEqual([
      [config.albumPrice, config.fundsRecipient, config.tokenIds],
    ]);
  });

  it("should handle empty token ids array", () => {
    const config: AlbumMintConfiguration = {
      tokenIds: [],
      fundsRecipient: "0x1234567890123456789012345678901234567890",
      albumPrice: 0n,
    };

    const encodedData = encodeCR1155AlbumConfigForMulticall(config);

    const abiItem = parseAbiItem(
      "function setAlbumMintConfiguration((uint96,address,uint256[])) external returns (uint256)",
    );

    const decoded = decodeFunctionData({
      abi: [abiItem],
      data: encodedData,
    });

    expect(decoded.args).toEqual([
      [config.albumPrice, config.fundsRecipient, config.tokenIds],
    ]);
  });

  it("should handle large token ids", () => {
    const config: AlbumMintConfiguration = {
      tokenIds: [999999n, 1000000n, 9999999n],
      fundsRecipient: "0x1111111111111111111111111111111111111111",
      albumPrice: 999999999n,
    };

    const encodedData = encodeCR1155AlbumConfigForMulticall(config);

    const abiItem = parseAbiItem(
      "function setAlbumMintConfiguration((uint96,address,uint256[])) external returns (uint256)",
    );

    const decoded = decodeFunctionData({
      abi: [abiItem],
      data: encodedData,
    });

    expect(decoded.args).toEqual([
      [config.albumPrice, config.fundsRecipient, config.tokenIds],
    ]);
  });

  it("should handle zero album price", () => {
    const config: AlbumMintConfiguration = {
      tokenIds: [1n, 2n],
      fundsRecipient: "0x1234567890123456789012345678901234567890",
      albumPrice: 0n,
    };

    const encodedData = encodeCR1155AlbumConfigForMulticall(config);

    const abiItem = parseAbiItem(
      "function setAlbumMintConfiguration((uint96,address,uint256[])) external returns (uint256)",
    );

    const decoded = decodeFunctionData({
      abi: [abiItem],
      data: encodedData,
    });

    expect(decoded.args).toEqual([
      [config.albumPrice, config.fundsRecipient, config.tokenIds],
    ]);
  });

  it("should handle many token ids", () => {
    const tokenIds = Array.from({ length: 20 }, (_, i) => BigInt(i + 1));
    const config: AlbumMintConfiguration = {
      tokenIds: tokenIds,
      fundsRecipient: "0x9999999999999999999999999999999999999999",
      albumPrice: 123456n,
    };

    const encodedData = encodeCR1155AlbumConfigForMulticall(config);

    const abiItem = parseAbiItem(
      "function setAlbumMintConfiguration((uint96,address,uint256[])) external returns (uint256)",
    );

    const decoded = decodeFunctionData({
      abi: [abiItem],
      data: encodedData,
    });

    expect(decoded.args).toEqual([
      [config.albumPrice, config.fundsRecipient, config.tokenIds],
    ]);
  });
});

describe("constructSetupCRAlbumData", () => {
  it("should construct album configuration with predicted token ids and converted price", () => {
    const releaseInfo: GetReleaseInfoWithSignaturesResponse = {
      squidward_: {
        cr_token_aggregate: {
          aggregate: {
            max: {
              token_index: 10,
            },
          },
        },
      },
      releases_by_pk: {
        title: "Test Album",
        short_url: "test-album",
        creator_id: "0x1234567890123456789012345678901234567890",
        chain_id: 84532,
        album_id: null,
        price: 0.1,
        payout_address: "0xabcdefabcdefabcdefabcdefabcdefabcdefabcd",
        is_hidden_by_artist: false,
        tracks: [
          {
            track: {
              id: "track-1",
              nft_id: null,
              track_signatures: [],
            },
          },
          {
            track: {
              id: "track-2",
              nft_id: null,
              track_signatures: [],
            },
          },
        ],
      },
    };

    const result = constructSetupCRAlbumData(releaseInfo);

    expect(result.tokenIds).toEqual([11n, 12n]);
    expect(result.fundsRecipient).toBe(
      "0xabcdefabcdefabcdefabcdefabcdefabcdefabcd",
    );
    // 0.1 USD = 100000 USDC (6 decimals)
    expect(result.albumPrice).toBe(100000n);
  });

  it("should handle mix of existing and new tracks", () => {
    const releaseInfo: GetReleaseInfoWithSignaturesResponse = {
      squidward_: {
        cr_token_aggregate: {
          aggregate: {
            max: {
              token_index: 5,
            },
          },
        },
      },
      releases_by_pk: {
        title: "Test Album",
        short_url: "test-album",
        creator_id: "0x1234567890123456789012345678901234567890",
        chain_id: 84532,
        album_id: null,
        price: 1.5,
        payout_address: "0x1111111111111111111111111111111111111111",
        is_hidden_by_artist: false,
        tracks: [
          {
            track: {
              id: "track-1",
              nft_id: "2",
              track_signatures: [],
            },
          },
          {
            track: {
              id: "track-2",
              nft_id: null,
              track_signatures: [],
            },
          },
          {
            track: {
              id: "track-3",
              nft_id: "4",
              track_signatures: [],
            },
          },
        ],
      },
    };

    const result = constructSetupCRAlbumData(releaseInfo);

    // Should have token ids: 2 (existing), 6 (new), 4 (existing)
    expect(result.tokenIds).toEqual([2n, 6n, 4n]);
    expect(result.fundsRecipient).toBe(
      "0x1111111111111111111111111111111111111111",
    );
    // 1.5 USD = 1500000 USDC (6 decimals)
    expect(result.albumPrice).toBe(1500000n);
  });

  it("should handle free album (price = 0)", () => {
    const releaseInfo: GetReleaseInfoWithSignaturesResponse = {
      squidward_: {
        cr_token_aggregate: {
          aggregate: {
            max: {
              token_index: null,
            },
          },
        },
      },
      releases_by_pk: {
        title: "Free Album",
        short_url: "free-album",
        creator_id: "0x1234567890123456789012345678901234567890",
        chain_id: 84532,
        album_id: null,
        price: 0,
        payout_address: "0x2222222222222222222222222222222222222222",
        is_hidden_by_artist: false,
        tracks: [
          {
            track: {
              id: "track-1",
              nft_id: null,
              track_signatures: [],
            },
          },
        ],
      },
    };

    const result = constructSetupCRAlbumData(releaseInfo);

    expect(result.tokenIds).toEqual([1n]);
    expect(result.fundsRecipient).toBe(
      "0x2222222222222222222222222222222222222222",
    );
    expect(result.albumPrice).toBe(0n);
  });

  it("should handle album with all existing tracks", () => {
    const releaseInfo: GetReleaseInfoWithSignaturesResponse = {
      squidward_: {
        cr_token_aggregate: {
          aggregate: {
            max: {
              token_index: 20,
            },
          },
        },
      },
      releases_by_pk: {
        title: "Existing Album",
        short_url: "existing-album",
        creator_id: "0x1234567890123456789012345678901234567890",
        chain_id: 84532,
        album_id: "album-123",
        price: 5.0,
        payout_address: "0x3333333333333333333333333333333333333333",
        is_hidden_by_artist: false,
        tracks: [
          {
            track: {
              id: "track-1",
              nft_id: "10",
              track_signatures: [],
            },
          },
          {
            track: {
              id: "track-2",
              nft_id: "11",
              track_signatures: [],
            },
          },
          {
            track: {
              id: "track-3",
              nft_id: "12",
              track_signatures: [],
            },
          },
        ],
      },
    };

    const result = constructSetupCRAlbumData(releaseInfo);

    expect(result.tokenIds).toEqual([10n, 11n, 12n]);
    expect(result.fundsRecipient).toBe(
      "0x3333333333333333333333333333333333333333",
    );
    // 5.0 USD = 5000000 USDC (6 decimals)
    expect(result.albumPrice).toBe(5000000n);
  });

  it("should handle various price values correctly", () => {
    const releaseInfo: GetReleaseInfoWithSignaturesResponse = {
      squidward_: {
        cr_token_aggregate: {
          aggregate: {
            max: {
              token_index: 1,
            },
          },
        },
      },
      releases_by_pk: {
        title: "Test Album",
        short_url: "test-album",
        creator_id: "0x1234567890123456789012345678901234567890",
        chain_id: 84532,
        album_id: null,
        price: 10.99,
        payout_address: "0x4444444444444444444444444444444444444444",
        is_hidden_by_artist: false,
        tracks: [
          {
            track: {
              id: "track-1",
              nft_id: null,
              track_signatures: [],
            },
          },
        ],
      },
    };

    const result = constructSetupCRAlbumData(releaseInfo);

    expect(result.tokenIds).toEqual([2n]);
    expect(result.fundsRecipient).toBe(
      "0x4444444444444444444444444444444444444444",
    );
    // 10.99 USD = 10990000 USDC (6 decimals)
    expect(result.albumPrice).toBe(10990000n);
  });

  it("should handle empty tracks array", () => {
    const releaseInfo: GetReleaseInfoWithSignaturesResponse = {
      squidward_: {
        cr_token_aggregate: {
          aggregate: {
            max: {
              token_index: 5,
            },
          },
        },
      },
      releases_by_pk: {
        title: "Empty Album",
        short_url: "empty-album",
        creator_id: "0x1234567890123456789012345678901234567890",
        chain_id: 84532,
        album_id: null,
        price: 1.0,
        payout_address: "0x5555555555555555555555555555555555555555",
        is_hidden_by_artist: false,
        tracks: [],
      },
    };

    const result = constructSetupCRAlbumData(releaseInfo);

    expect(result.tokenIds).toEqual([]);
    expect(result.fundsRecipient).toBe(
      "0x5555555555555555555555555555555555555555",
    );
    expect(result.albumPrice).toBe(1000000n);
  });
});
