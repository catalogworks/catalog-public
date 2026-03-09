import { describe, expect, it } from "bun:test";
import { baseSepolia, base } from "viem/chains";
import {
  prepareSplitsForMulticall,
  scaleAllocationsToIntegers,
  toValidatedSplitConfig,
} from "../src/utils/engine/deploySplits";
import type { SplitConfig, SplitsCreation } from "../src/types/splits";
import type { ContractWriteRequest } from "../src/utils/engine/sendTransaction";

const address1 = "0xa5a1788dc730649AC1063C136599cB53A600940b";
const address2 = "0x4Fe62cA69623Ad1397df73706152c76593b45432";
const address3 = "0xAFe62cA69623Ad1397df73706152c76593b45469";
const address4 = "0xCFe92cA69623Ad1397df73706152c76593b45469";

const SALT =
  "0x94f6b8d742326a427946859f34f984816dcf89c663884bb954f72531693f078e";

describe("prepareBulkSplitContractWrites", async () => {
  it("it should generate the correct request for thirdweb/engine", async () => {
    const split1: SplitsCreation = {
      transaction_hash: null,
      owner: address2,
      creator: address2,
      salt: SALT,
      chain_id: baseSepolia.id,
      split_address: address1,
      split: {
        recipients: [address2, address3],
        totalAllocation: 100,
        allocations: [50, 50],
        distributionIncentive: 0,
      },
    };

    const split2: SplitsCreation = {
      transaction_hash: null,
      owner: address2,
      creator: address2,
      salt: SALT,
      chain_id: baseSepolia.id,
      split_address: address1,
      split: {
        recipients: [address2, address4],
        totalAllocation: 100,
        allocations: [50, 50],
        distributionIncentive: 0,
      },
    };

    const splitWrites = prepareSplitsForMulticall(
      [split1, split2],
      baseSepolia.id,
    );

    const expectedBody: ContractWriteRequest["body"] = {
      abi: [
        {
          name: "aggregate",
          type: "function",
          inputs: [
            {
              name: "calls",
              type: "tuple[]",
              components: [
                {
                  name: "target",
                  type: "address",
                },
                {
                  name: "callData",
                  type: "bytes",
                },
              ],
            },
          ],
          outputs: [
            {
              name: "blockNumber",
              type: "uint256",
            },
            {
              name: "returnData",
              type: "bytes[]",
            },
          ],
          stateMutability: "nonpayable",
        },
      ],
      functionName: "aggregate",
      args: [
        [
          {
            target: "0xaDC87646f736d6A82e9a6539cddC488b2aA07f38",
            callData:
              "0xf79918b000000000000000000000000000000000000000000000000000000000000000800000000000000000000000004fe62ca69623ad1397df73706152c76593b454320000000000000000000000004fe62ca69623ad1397df73706152c76593b4543294f6b8d742326a427946859f34f984816dcf89c663884bb954f72531693f078e000000000000000000000000000000000000000000000000000000000000008000000000000000000000000000000000000000000000000000000000000000e000000000000000000000000000000000000000000000000000000000000f4240000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000020000000000000000000000004fe62ca69623ad1397df73706152c76593b45432000000000000000000000000afe62ca69623ad1397df73706152c76593b454690000000000000000000000000000000000000000000000000000000000000002000000000000000000000000000000000000000000000000000000000007a120000000000000000000000000000000000000000000000000000000000007a120",
          },
          {
            target: "0xaDC87646f736d6A82e9a6539cddC488b2aA07f38",
            callData:
              "0xf79918b000000000000000000000000000000000000000000000000000000000000000800000000000000000000000004fe62ca69623ad1397df73706152c76593b454320000000000000000000000004fe62ca69623ad1397df73706152c76593b4543294f6b8d742326a427946859f34f984816dcf89c663884bb954f72531693f078e000000000000000000000000000000000000000000000000000000000000008000000000000000000000000000000000000000000000000000000000000000e000000000000000000000000000000000000000000000000000000000000f4240000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000020000000000000000000000004fe62ca69623ad1397df73706152c76593b45432000000000000000000000000cfe92ca69623ad1397df73706152c76593b454690000000000000000000000000000000000000000000000000000000000000002000000000000000000000000000000000000000000000000000000000007a120000000000000000000000000000000000000000000000000000000000007a120",
          },
        ],
      ],
    };

    expect(splitWrites).toBeDefined();
    expect(splitWrites?.body).toEqual(expectedBody);
  });
});

describe("scaleAllocationsToIntegers", async () => {
  it("should properly scale any floating points to integers", async () => {
    const split: SplitConfig = {
      recipients: [address2, address3],
      totalAllocation: 100,
      allocations: [59.24, 40.76],
      distributionIncentive: 0,
    };

    const scaled = scaleAllocationsToIntegers(
      split.allocations,
      split.totalAllocation,
    );
    expect(scaled.allocations).toEqual([592400, 407600]);
    expect(scaled.totalAllocation).toEqual(1000000);
  });

  it("should not scale if already integers", async () => {
    const split: SplitConfig = {
      recipients: [address2, address3],
      totalAllocation: 100,
      allocations: [60, 40],
      distributionIncentive: 0,
    };

    const scaled = scaleAllocationsToIntegers(
      split.allocations,
      split.totalAllocation,
    );
    expect(scaled.allocations).toEqual([600000, 400000]);
    expect(scaled.totalAllocation).toEqual(1000000);
  });

  it("should handle three-way split with decimals", () => {
    const split: SplitConfig = {
      recipients: [address2, address3, address4],
      totalAllocation: 100,
      allocations: [33.33, 33.33, 33.34],
      distributionIncentive: 0,
    };

    const scaled = scaleAllocationsToIntegers(
      split.allocations,
      split.totalAllocation,
    );

    expect(scaled.allocations.every((x) => Number.isInteger(x))).toBe(true);
    expect(Number.isInteger(scaled.totalAllocation)).toBe(true);
  });

  it("should preserve proportions after scaling", () => {
    const allocations = [25, 75];
    const totalAllocation = 100;

    const scaled = scaleAllocationsToIntegers(allocations, totalAllocation);

    const ratio = scaled.allocations[0] / scaled.allocations[1];
    expect(ratio).toBeCloseTo(25 / 75, 2);
  });

  it("should handle single allocation", () => {
    const allocations = [100];
    const totalAllocation = 100;

    const scaled = scaleAllocationsToIntegers(allocations, totalAllocation);

    expect(scaled.allocations[0]).toBe(1000000);
    expect(scaled.totalAllocation).toBe(1000000);
  });

  it("should handle complex decimal allocations", () => {
    const allocations = [12.34, 56.78, 30.88];
    const totalAllocation = 100;

    const scaled = scaleAllocationsToIntegers(allocations, totalAllocation);

    expect(scaled.allocations.every((x) => Number.isInteger(x))).toBe(true);
    expect(Number.isInteger(scaled.totalAllocation)).toBe(true);
  });
});

describe("toValidatedSplitConfig", () => {
  it("should validate and scale a simple split config", () => {
    const config: SplitConfig = {
      recipients: [address2 as `0x${string}`, address3 as `0x${string}`],
      allocations: [50, 50],
      totalAllocation: 100,
      distributionIncentive: 0,
    };

    const result = toValidatedSplitConfig(config);

    expect(result.allocations.every((x) => Number.isInteger(x))).toBe(true);
    expect(Number.isInteger(result.totalAllocation)).toBe(true);
  });

  it("should checksum recipient addresses", () => {
    const lowercaseAddress =
      "0xabcdef1234567890abcdef1234567890abcdef12" as `0x${string}`;
    const config: SplitConfig = {
      recipients: [lowercaseAddress],
      allocations: [100],
      totalAllocation: 100,
      distributionIncentive: 0,
    };

    const result = toValidatedSplitConfig(config);

    // Should be checksummed (mixed case)
    expect(result.recipients[0]).toBe(
      "0xabCDEF1234567890ABcDEF1234567890aBCDeF12",
    );
  });

  it("should preserve distributionIncentive", () => {
    const config: SplitConfig = {
      recipients: [address2 as `0x${string}`],
      allocations: [100],
      totalAllocation: 100,
      distributionIncentive: 5,
    };

    const result = toValidatedSplitConfig(config);

    expect(result.distributionIncentive).toBe(5);
  });

  it("should handle multiple recipients with checksumming", () => {
    const config: SplitConfig = {
      recipients: [
        "0xabcdef1234567890abcdef1234567890abcdef12" as `0x${string}`,
        address2 as `0x${string}`,
        address3 as `0x${string}`,
      ],
      allocations: [33.33, 33.33, 33.34],
      totalAllocation: 100,
      distributionIncentive: 0,
    };

    const result = toValidatedSplitConfig(config);

    expect(result.recipients).toHaveLength(3);
    // All addresses should be checksummed
    result.recipients.forEach((addr) => {
      expect(addr).toMatch(/^0x[a-fA-F0-9]{40}$/);
    });
  });

  it("should scale allocations correctly", () => {
    const config: SplitConfig = {
      recipients: [address2 as `0x${string}`, address3 as `0x${string}`],
      allocations: [70, 30],
      totalAllocation: 100,
      distributionIncentive: 0,
    };

    const result = toValidatedSplitConfig(config);

    expect(result.allocations[0]).toBe(700000);
    expect(result.allocations[1]).toBe(300000);
    expect(result.totalAllocation).toBe(1000000);
  });

  it("should handle decimal allocations", () => {
    const config: SplitConfig = {
      recipients: [address2 as `0x${string}`, address3 as `0x${string}`],
      allocations: [59.24, 40.76],
      totalAllocation: 100,
      distributionIncentive: 10,
    };

    const result = toValidatedSplitConfig(config);

    expect(result.allocations.every((x) => Number.isInteger(x))).toBe(true);
    expect(Number.isInteger(result.totalAllocation)).toBe(true);
    expect(result.distributionIncentive).toBe(10);
  });

  it("should maintain all recipients after validation", () => {
    const config: SplitConfig = {
      recipients: [
        address2 as `0x${string}`,
        address3 as `0x${string}`,
        address4 as `0x${string}`,
      ],
      allocations: [40, 30, 30],
      totalAllocation: 100,
      distributionIncentive: 0,
    };

    const result = toValidatedSplitConfig(config);

    expect(result.recipients).toHaveLength(3);
    expect(result.allocations).toHaveLength(3);
  });
});

describe("prepareSplitsForMulticall - additional tests", () => {
  it("should return null when all splits have transaction hashes", () => {
    const splits: SplitsCreation[] = [
      {
        split_address: address1 as `0x${string}`,
        transaction_hash:
          "0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef" as `0x${string}`,
        owner: address2 as `0x${string}`,
        creator: address2 as `0x${string}`,
        salt: SALT as `0x${string}`,
        split: {
          recipients: [address2 as `0x${string}`],
          allocations: [100],
          totalAllocation: 100,
          distributionIncentive: 0,
        },
        chain_id: 84532,
      },
    ];

    const result = prepareSplitsForMulticall(splits, baseSepolia.id);

    expect(result).toBeNull();
  });

  it("should filter out splits that already have transaction hash", () => {
    const splits: SplitsCreation[] = [
      {
        split_address: address1 as `0x${string}`,
        transaction_hash: null,
        owner: address2 as `0x${string}`,
        creator: address2 as `0x${string}`,
        salt: SALT as `0x${string}`,
        split: {
          recipients: [address2 as `0x${string}`],
          allocations: [100],
          totalAllocation: 100,
          distributionIncentive: 0,
        },
        chain_id: 84532,
      },
      {
        split_address: address3 as `0x${string}`,
        transaction_hash:
          "0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890" as `0x${string}`,
        owner: address3 as `0x${string}`,
        creator: address3 as `0x${string}`,
        salt: "0x0000000000000000000000000000000000000000000000000000000000000002" as `0x${string}`,
        split: {
          recipients: [address3 as `0x${string}`],
          allocations: [100],
          totalAllocation: 100,
          distributionIncentive: 0,
        },
        chain_id: 84532,
      },
    ];

    const result = prepareSplitsForMulticall(splits, baseSepolia.id);

    expect(result).not.toBeNull();
    const calls = result?.body.args[0] as Array<{
      target: `0x${string}`;
      callData: `0x${string}`;
    }>;
    expect(calls).toHaveLength(1);
  });

  it("should work with Base chain ID", () => {
    const splits: SplitsCreation[] = [
      {
        split_address: address1 as `0x${string}`,
        transaction_hash: null,
        owner: address2 as `0x${string}`,
        creator: address2 as `0x${string}`,
        salt: SALT as `0x${string}`,
        split: {
          recipients: [address2 as `0x${string}`],
          allocations: [100],
          totalAllocation: 100,
          distributionIncentive: 0,
        },
        chain_id: 8453,
      },
    ];

    const result = prepareSplitsForMulticall(splits, base.id);

    expect(result).not.toBeNull();
    expect(result?.url).toContain(`/contract/${base.id}/`);
  });

  it("should return null for empty splits array", () => {
    const splits: SplitsCreation[] = [];

    const result = prepareSplitsForMulticall(splits, baseSepolia.id);

    expect(result).toBeNull();
  });

  it("should handle splits with distribution incentive", () => {
    const splits: SplitsCreation[] = [
      {
        split_address: address1 as `0x${string}`,
        transaction_hash: null,
        owner: address2 as `0x${string}`,
        creator: address2 as `0x${string}`,
        salt: SALT as `0x${string}`,
        split: {
          recipients: [address2 as `0x${string}`, address3 as `0x${string}`],
          allocations: [70, 30],
          totalAllocation: 100,
          distributionIncentive: 10,
        },
        chain_id: 84532,
      },
    ];

    const result = prepareSplitsForMulticall(splits, baseSepolia.id);

    expect(result).not.toBeNull();
    expect(result?.body.functionName).toBe("aggregate");
  });

  it("should use aggregate function for multicall", () => {
    const splits: SplitsCreation[] = [
      {
        split_address: address1 as `0x${string}`,
        transaction_hash: null,
        owner: address2 as `0x${string}`,
        creator: address2 as `0x${string}`,
        salt: SALT as `0x${string}`,
        split: {
          recipients: [address2 as `0x${string}`],
          allocations: [100],
          totalAllocation: 100,
          distributionIncentive: 0,
        },
        chain_id: 84532,
      },
    ];

    const result = prepareSplitsForMulticall(splits, baseSepolia.id);

    expect(result).not.toBeNull();
    expect(result?.body.functionName).toBe("aggregate");
  });
});
