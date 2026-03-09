import { describe, expect, it } from "bun:test";
import {
  extractAlbumIdFromMintConfiguration,
  extractTokenIdFromMintConfiguration,
  extractReferralRewardStatus,
} from "../src/utils/engine/getLogsForTransaction";
import { encodeEventTopics, type Log } from "viem";
import { parseAbiItem } from "viem";

describe("extractAlbumIdFromMintConfiguration", async () => {
  it("should extract the correct album id from a mint configuration event", async () => {
    const releaseContract = "0x1234567890123456789012345678901234567890";
    const albumId = 12345n;

    // Create the event ABI
    const eventAbi = parseAbiItem(
      "event AlbumMintConfigurationUpdated(address indexed releaseContract, uint256 indexed albumId, (uint96,address,uint256[]) configuration)",
    );

    // Encode the topics (indexed parameters)
    const topics = encodeEventTopics({
      abi: [eventAbi],
      eventName: "AlbumMintConfigurationUpdated",
      args: {
        releaseContract: releaseContract as `0x${string}`,
        albumId: albumId,
      },
    });

    // Create a mock log with the encoded data
    const mockLog: Log = {
      address: "0x0000000000000000000000000000000000000000",
      blockHash:
        "0x0000000000000000000000000000000000000000000000000000000000000000",
      blockNumber: 1n,
      data: "0x0000000000000000000000000000000000000000000000000000000000000020000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000060000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000",
      logIndex: 0,
      removed: false,
      topics: topics,
      transactionHash:
        "0x0000000000000000000000000000000000000000000000000000000000000000",
      transactionIndex: 0,
    };

    const extractedAlbumId = extractAlbumIdFromMintConfiguration(mockLog);

    expect(extractedAlbumId).toEqual(albumId);
  });

  it("should handle different album ids correctly", async () => {
    const releaseContract = "0xabcdefabcdefabcdefabcdefabcdefabcdefabcd";
    const albumId = 999999n;

    const eventAbi = parseAbiItem(
      "event AlbumMintConfigurationUpdated(address indexed releaseContract, uint256 indexed albumId, (uint96,address,uint256[]) configuration)",
    );

    const topics = encodeEventTopics({
      abi: [eventAbi],
      eventName: "AlbumMintConfigurationUpdated",
      args: {
        releaseContract: releaseContract as `0x${string}`,
        albumId: albumId,
      },
    });

    const mockLog: Log = {
      address: "0x0000000000000000000000000000000000000000",
      blockHash:
        "0x0000000000000000000000000000000000000000000000000000000000000000",
      blockNumber: 1n,
      data: "0x0000000000000000000000000000000000000000000000000000000000000020000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000060000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000",
      logIndex: 0,
      removed: false,
      topics: topics,
      transactionHash:
        "0x0000000000000000000000000000000000000000000000000000000000000000",
      transactionIndex: 0,
    };

    const extractedAlbumId = extractAlbumIdFromMintConfiguration(mockLog);

    expect(extractedAlbumId).toEqual(albumId);
  });
});

describe("extractTokenIdFromMintConfiguration", async () => {
  it("should extract the correct token id from a mint configuration event", async () => {
    const releaseContract = "0x1234567890123456789012345678901234567890";
    const tokenId = 42n;

    // Create the event ABI
    const eventAbi = parseAbiItem(
      "event MintConfigurationUpdated(address indexed releaseContract, uint256 indexed tokenId, (uint96,address) configuration)",
    );

    // Encode the topics (indexed parameters)
    const topics = encodeEventTopics({
      abi: [eventAbi],
      eventName: "MintConfigurationUpdated",
      args: {
        releaseContract: releaseContract as `0x${string}`,
        tokenId: tokenId,
      },
    });

    // Create a mock log with the encoded data
    const mockLog: Log = {
      address: "0x0000000000000000000000000000000000000000",
      blockHash:
        "0x0000000000000000000000000000000000000000000000000000000000000000",
      blockNumber: 1n,
      data: "0x00000000000000000000000000000000000000000000000000000000000000200000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000",
      logIndex: 0,
      removed: false,
      topics: topics,
      transactionHash:
        "0x0000000000000000000000000000000000000000000000000000000000000000",
      transactionIndex: 0,
    };

    const extractedTokenId = extractTokenIdFromMintConfiguration(mockLog);

    expect(extractedTokenId).toEqual(tokenId);
  });

  it("should handle large token ids correctly", async () => {
    const releaseContract = "0xabcdefabcdefabcdefabcdefabcdefabcdefabcd";
    const tokenId = 123456789n;

    const eventAbi = parseAbiItem(
      "event MintConfigurationUpdated(address indexed releaseContract, uint256 indexed tokenId, (uint96,address) configuration)",
    );

    const topics = encodeEventTopics({
      abi: [eventAbi],
      eventName: "MintConfigurationUpdated",
      args: {
        releaseContract: releaseContract as `0x${string}`,
        tokenId: tokenId,
      },
    });

    const mockLog: Log = {
      address: "0x0000000000000000000000000000000000000000",
      blockHash:
        "0x0000000000000000000000000000000000000000000000000000000000000000",
      blockNumber: 1n,
      data: "0x00000000000000000000000000000000000000000000000000000000000000200000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000",
      logIndex: 0,
      removed: false,
      topics: topics,
      transactionHash:
        "0x0000000000000000000000000000000000000000000000000000000000000000",
      transactionIndex: 0,
    };

    const extractedTokenId = extractTokenIdFromMintConfiguration(mockLog);

    expect(extractedTokenId).toEqual(tokenId);
  });
});

describe("extractReferralRewardStatus", async () => {
  it("should extract true when referral rewards are enabled", async () => {
    const releaseContract = "0x1234567890123456789012345678901234567890";
    const enabled = true;

    // Create the event ABI
    const eventAbi = parseAbiItem(
      "event ReferralRewardToggled(address indexed releaseContract, bool enabled)",
    );

    // Encode the topics (indexed parameters)
    const topics = encodeEventTopics({
      abi: [eventAbi],
      eventName: "ReferralRewardToggled",
      args: {
        releaseContract: releaseContract as `0x${string}`,
      },
    });

    // Create a mock log with the encoded data
    // The boolean value is encoded in the data field
    const mockLog: Log = {
      address: "0x0000000000000000000000000000000000000000",
      blockHash:
        "0x0000000000000000000000000000000000000000000000000000000000000000",
      blockNumber: 1n,
      data: "0x0000000000000000000000000000000000000000000000000000000000000001", // true
      logIndex: 0,
      removed: false,
      topics: topics,
      transactionHash:
        "0x0000000000000000000000000000000000000000000000000000000000000000",
      transactionIndex: 0,
    };

    const extractedStatus = extractReferralRewardStatus(mockLog);

    expect(extractedStatus).toEqual(enabled);
  });

  it("should extract false when referral rewards are disabled", async () => {
    const releaseContract = "0xabcdefabcdefabcdefabcdefabcdefabcdefabcd";
    const enabled = false;

    const eventAbi = parseAbiItem(
      "event ReferralRewardToggled(address indexed releaseContract, bool enabled)",
    );

    const topics = encodeEventTopics({
      abi: [eventAbi],
      eventName: "ReferralRewardToggled",
      args: {
        releaseContract: releaseContract as `0x${string}`,
      },
    });

    // The boolean value is encoded in the data field
    const mockLog: Log = {
      address: "0x0000000000000000000000000000000000000000",
      blockHash:
        "0x0000000000000000000000000000000000000000000000000000000000000000",
      blockNumber: 1n,
      data: "0x0000000000000000000000000000000000000000000000000000000000000000", // false
      logIndex: 0,
      removed: false,
      topics: topics,
      transactionHash:
        "0x0000000000000000000000000000000000000000000000000000000000000000",
      transactionIndex: 0,
    };

    const extractedStatus = extractReferralRewardStatus(mockLog);

    expect(extractedStatus).toEqual(enabled);
  });
});
