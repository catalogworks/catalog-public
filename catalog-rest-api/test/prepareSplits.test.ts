import { describe, expect, it } from "bun:test";
import {
  prepareSplitMulticalls,
  prepareSplitMulticallsMultipleTargets,
} from "../src/utils/engine/deploySplitsMulticall";
import type { SplitsFunctionDataForEngine } from "../src/types/splits";
import { splitV2FactoryABI, splitV2ABI } from "../src/constants/splits";
import { multicallDeployments, multicallAbi } from "../src/constants/multicall";
import { baseSepolia, base } from "viem/chains";
import { zeroAddress } from "viem";

describe("prepareSplitMulticalls", () => {
  const testTarget = "0x1234567890123456789012345678901234567890" as `0x${string}`;
  const testRecipient1 =
    "0xabcdef1234567890abcdef1234567890abcdef12" as `0x${string}`;
  const testRecipient2 =
    "0x9876543210987654321098765432109876543210" as `0x${string}`;

  it("should generate correct request for single split creation", () => {
    const functionData: SplitsFunctionDataForEngine = {
      functionName: "createSplitDeterministic",
      args: [
        {
          recipients: [testRecipient1, testRecipient2],
          allocations: [500000, 500000],
          totalAllocation: 1000000,
          distributionIncentive: 0,
        },
        testRecipient1,
        testRecipient1,
        "0x0000000000000000000000000000000000000000000000000000000000000001",
      ],
      abi: splitV2FactoryABI,
    };

    const request = prepareSplitMulticalls(
      testTarget,
      [functionData],
      baseSepolia.id,
    );

    expect(request).toHaveProperty("url");
    expect(request).toHaveProperty("headers");
    expect(request).toHaveProperty("body");
  });

  it("should target the multicall contract address", () => {
    const functionData: SplitsFunctionDataForEngine = {
      functionName: "createSplitDeterministic",
      args: [
        {
          recipients: [testRecipient1],
          allocations: [1000000],
          totalAllocation: 1000000,
          distributionIncentive: 0,
        },
        testRecipient1,
        testRecipient1,
        "0x0000000000000000000000000000000000000000000000000000000000000001",
      ],
      abi: splitV2FactoryABI,
    };

    const request = prepareSplitMulticalls(
      testTarget,
      [functionData],
      baseSepolia.id,
    );

    // URL should contain the multicall contract address
    expect(request.url).toContain(multicallDeployments[baseSepolia.id]);
  });

  it("should use aggregate function name", () => {
    const functionData: SplitsFunctionDataForEngine = {
      functionName: "createSplitDeterministic",
      args: [
        {
          recipients: [testRecipient1],
          allocations: [1000000],
          totalAllocation: 1000000,
          distributionIncentive: 0,
        },
        testRecipient1,
        testRecipient1,
        "0x0000000000000000000000000000000000000000000000000000000000000001",
      ],
      abi: splitV2FactoryABI,
    };

    const request = prepareSplitMulticalls(
      testTarget,
      [functionData],
      baseSepolia.id,
    );

    expect(request.body.functionName).toBe("aggregate");
  });

  it("should use multicall ABI", () => {
    const functionData: SplitsFunctionDataForEngine = {
      functionName: "createSplitDeterministic",
      args: [
        {
          recipients: [testRecipient1],
          allocations: [1000000],
          totalAllocation: 1000000,
          distributionIncentive: 0,
        },
        testRecipient1,
        testRecipient1,
        "0x0000000000000000000000000000000000000000000000000000000000000001",
      ],
      abi: splitV2FactoryABI,
    };

    const request = prepareSplitMulticalls(
      testTarget,
      [functionData],
      baseSepolia.id,
    );

    expect(request.body.abi).toEqual(multicallAbi);
  });

  it("should handle multiple split creations", () => {
    const functionData1: SplitsFunctionDataForEngine = {
      functionName: "createSplitDeterministic",
      args: [
        {
          recipients: [testRecipient1],
          allocations: [1000000],
          totalAllocation: 1000000,
          distributionIncentive: 0,
        },
        testRecipient1,
        testRecipient1,
        "0x0000000000000000000000000000000000000000000000000000000000000001",
      ],
      abi: splitV2FactoryABI,
    };

    const functionData2: SplitsFunctionDataForEngine = {
      functionName: "createSplitDeterministic",
      args: [
        {
          recipients: [testRecipient2],
          allocations: [1000000],
          totalAllocation: 1000000,
          distributionIncentive: 0,
        },
        testRecipient2,
        testRecipient2,
        "0x0000000000000000000000000000000000000000000000000000000000000002",
      ],
      abi: splitV2FactoryABI,
    };

    const request = prepareSplitMulticalls(
      testTarget,
      [functionData1, functionData2],
      baseSepolia.id,
    );

    // Args should contain an array of calls
    expect(Array.isArray(request.body.args[0])).toBe(true);
    expect(request.body.args[0]).toHaveLength(2);
  });

  it("should encode calldata for each split", () => {
    const functionData: SplitsFunctionDataForEngine = {
      functionName: "createSplitDeterministic",
      args: [
        {
          recipients: [testRecipient1],
          allocations: [1000000],
          totalAllocation: 1000000,
          distributionIncentive: 0,
        },
        testRecipient1,
        testRecipient1,
        "0x0000000000000000000000000000000000000000000000000000000000000001",
      ],
      abi: splitV2FactoryABI,
    };

    const request = prepareSplitMulticalls(
      testTarget,
      [functionData],
      baseSepolia.id,
    );

    const calls = request.body.args[0] as Array<{
      target: `0x${string}`;
      callData: `0x${string}`;
    }>;

    expect(calls[0]).toHaveProperty("target");
    expect(calls[0]).toHaveProperty("callData");
    expect(calls[0].target).toBe(testTarget);
    expect(calls[0].callData).toMatch(/^0x[a-fA-F0-9]+$/);
  });

  it("should handle distribute function", () => {
    const functionData: SplitsFunctionDataForEngine = {
      functionName: "distribute",
      args: [
        {
          recipients: [testRecipient1],
          allocations: [1000000],
          totalAllocation: 1000000,
          distributionIncentive: 0,
        },
        zeroAddress, // token
        testRecipient1, // distributor
      ],
      abi: splitV2ABI,
    };

    const request = prepareSplitMulticalls(
      testTarget,
      [functionData],
      baseSepolia.id,
    );

    expect(request).toHaveProperty("body");
    expect(request.body.functionName).toBe("aggregate");
  });

  it("should work with Base chain ID", () => {
    const functionData: SplitsFunctionDataForEngine = {
      functionName: "createSplitDeterministic",
      args: [
        {
          recipients: [testRecipient1],
          allocations: [1000000],
          totalAllocation: 1000000,
          distributionIncentive: 0,
        },
        testRecipient1,
        testRecipient1,
        "0x0000000000000000000000000000000000000000000000000000000000000001",
      ],
      abi: splitV2FactoryABI,
    };

    const request = prepareSplitMulticalls(testTarget, [functionData], base.id);

    expect(request.url).toContain(`/contract/${base.id}/`);
    expect(request.url).toContain(multicallDeployments[base.id]);
  });

  it("should work with Base Sepolia chain ID", () => {
    const functionData: SplitsFunctionDataForEngine = {
      functionName: "createSplitDeterministic",
      args: [
        {
          recipients: [testRecipient1],
          allocations: [1000000],
          totalAllocation: 1000000,
          distributionIncentive: 0,
        },
        testRecipient1,
        testRecipient1,
        "0x0000000000000000000000000000000000000000000000000000000000000001",
      ],
      abi: splitV2FactoryABI,
    };

    const request = prepareSplitMulticalls(
      testTarget,
      [functionData],
      baseSepolia.id,
    );

    expect(request.url).toContain(`/contract/${baseSepolia.id}/`);
    expect(request.url).toContain(multicallDeployments[baseSepolia.id]);
  });
});

describe("prepareSplitMulticallsMultipleTargets", () => {
  const testTarget1 =
    "0x1234567890123456789012345678901234567890" as `0x${string}`;
  const testTarget2 =
    "0xabcdef1234567890abcdef1234567890abcdef12" as `0x${string}`;
  const testRecipient1 =
    "0x9876543210987654321098765432109876543210" as `0x${string}`;
  const testRecipient2 =
    "0x5555555555555555555555555555555555555555" as `0x${string}`;

  it("should generate correct request for multiple targets", () => {
    const functionData1: SplitsFunctionDataForEngine = {
      functionName: "distribute",
      args: [
        {
          recipients: [testRecipient1],
          allocations: [1000000],
          totalAllocation: 1000000,
          distributionIncentive: 0,
        },
        zeroAddress,
        testRecipient1,
      ],
      abi: splitV2ABI,
    };

    const functionData2: SplitsFunctionDataForEngine = {
      functionName: "distribute",
      args: [
        {
          recipients: [testRecipient2],
          allocations: [1000000],
          totalAllocation: 1000000,
          distributionIncentive: 0,
        },
        zeroAddress,
        testRecipient2,
      ],
      abi: splitV2ABI,
    };

    const request = prepareSplitMulticallsMultipleTargets(
      [testTarget1, testTarget2],
      [functionData1, functionData2],
      baseSepolia.id,
    );

    expect(request).toHaveProperty("url");
    expect(request).toHaveProperty("headers");
    expect(request).toHaveProperty("body");
  });

  it("should use different targets for each call", () => {
    const functionData1: SplitsFunctionDataForEngine = {
      functionName: "distribute",
      args: [
        {
          recipients: [testRecipient1],
          allocations: [1000000],
          totalAllocation: 1000000,
          distributionIncentive: 0,
        },
        zeroAddress,
        testRecipient1,
      ],
      abi: splitV2ABI,
    };

    const functionData2: SplitsFunctionDataForEngine = {
      functionName: "distribute",
      args: [
        {
          recipients: [testRecipient2],
          allocations: [1000000],
          totalAllocation: 1000000,
          distributionIncentive: 0,
        },
        zeroAddress,
        testRecipient2,
      ],
      abi: splitV2ABI,
    };

    const request = prepareSplitMulticallsMultipleTargets(
      [testTarget1, testTarget2],
      [functionData1, functionData2],
      baseSepolia.id,
    );

    const calls = request.body.args[0] as Array<{
      target: `0x${string}`;
      callData: `0x${string}`;
    }>;

    expect(calls).toHaveLength(2);
    expect(calls[0].target).toBe(testTarget1);
    expect(calls[1].target).toBe(testTarget2);
  });

  it("should target the multicall contract address", () => {
    const functionData: SplitsFunctionDataForEngine = {
      functionName: "distribute",
      args: [
        {
          recipients: [testRecipient1],
          allocations: [1000000],
          totalAllocation: 1000000,
          distributionIncentive: 0,
        },
        zeroAddress,
        testRecipient1,
      ],
      abi: splitV2ABI,
    };

    const request = prepareSplitMulticallsMultipleTargets(
      [testTarget1],
      [functionData],
      baseSepolia.id,
    );

    expect(request.url).toContain(multicallDeployments[baseSepolia.id]);
  });

  it("should use aggregate function name", () => {
    const functionData: SplitsFunctionDataForEngine = {
      functionName: "distribute",
      args: [
        {
          recipients: [testRecipient1],
          allocations: [1000000],
          totalAllocation: 1000000,
          distributionIncentive: 0,
        },
        zeroAddress,
        testRecipient1,
      ],
      abi: splitV2ABI,
    };

    const request = prepareSplitMulticallsMultipleTargets(
      [testTarget1],
      [functionData],
      baseSepolia.id,
    );

    expect(request.body.functionName).toBe("aggregate");
  });

  it("should use multicall ABI", () => {
    const functionData: SplitsFunctionDataForEngine = {
      functionName: "distribute",
      args: [
        {
          recipients: [testRecipient1],
          allocations: [1000000],
          totalAllocation: 1000000,
          distributionIncentive: 0,
        },
        zeroAddress,
        testRecipient1,
      ],
      abi: splitV2ABI,
    };

    const request = prepareSplitMulticallsMultipleTargets(
      [testTarget1],
      [functionData],
      baseSepolia.id,
    );

    expect(request.body.abi).toEqual(multicallAbi);
  });

  it("should encode calldata for each split distribution", () => {
    const functionData1: SplitsFunctionDataForEngine = {
      functionName: "distribute",
      args: [
        {
          recipients: [testRecipient1],
          allocations: [1000000],
          totalAllocation: 1000000,
          distributionIncentive: 0,
        },
        zeroAddress,
        testRecipient1,
      ],
      abi: splitV2ABI,
    };

    const functionData2: SplitsFunctionDataForEngine = {
      functionName: "distribute",
      args: [
        {
          recipients: [testRecipient2],
          allocations: [1000000],
          totalAllocation: 1000000,
          distributionIncentive: 0,
        },
        zeroAddress,
        testRecipient2,
      ],
      abi: splitV2ABI,
    };

    const request = prepareSplitMulticallsMultipleTargets(
      [testTarget1, testTarget2],
      [functionData1, functionData2],
      baseSepolia.id,
    );

    const calls = request.body.args[0] as Array<{
      target: `0x${string}`;
      callData: `0x${string}`;
    }>;

    expect(calls[0]).toHaveProperty("callData");
    expect(calls[1]).toHaveProperty("callData");
    expect(calls[0].callData).toMatch(/^0x[a-fA-F0-9]+$/);
    expect(calls[1].callData).toMatch(/^0x[a-fA-F0-9]+$/);
  });

  it("should handle three targets", () => {
    const testTarget3 =
      "0x6666666666666666666666666666666666666666" as `0x${string}`;
    const testRecipient3 =
      "0x7777777777777777777777777777777777777777" as `0x${string}`;

    const functionData1: SplitsFunctionDataForEngine = {
      functionName: "distribute",
      args: [
        {
          recipients: [testRecipient1],
          allocations: [1000000],
          totalAllocation: 1000000,
          distributionIncentive: 0,
        },
        zeroAddress,
        testRecipient1,
      ],
      abi: splitV2ABI,
    };

    const functionData2: SplitsFunctionDataForEngine = {
      functionName: "distribute",
      args: [
        {
          recipients: [testRecipient2],
          allocations: [1000000],
          totalAllocation: 1000000,
          distributionIncentive: 0,
        },
        zeroAddress,
        testRecipient2,
      ],
      abi: splitV2ABI,
    };

    const functionData3: SplitsFunctionDataForEngine = {
      functionName: "distribute",
      args: [
        {
          recipients: [testRecipient3],
          allocations: [1000000],
          totalAllocation: 1000000,
          distributionIncentive: 0,
        },
        zeroAddress,
        testRecipient3,
      ],
      abi: splitV2ABI,
    };

    const request = prepareSplitMulticallsMultipleTargets(
      [testTarget1, testTarget2, testTarget3],
      [functionData1, functionData2, functionData3],
      baseSepolia.id,
    );

    const calls = request.body.args[0] as Array<{
      target: `0x${string}`;
      callData: `0x${string}`;
    }>;

    expect(calls).toHaveLength(3);
    expect(calls[0].target).toBe(testTarget1);
    expect(calls[1].target).toBe(testTarget2);
    expect(calls[2].target).toBe(testTarget3);
  });

  it("should work with Base chain ID", () => {
    const functionData: SplitsFunctionDataForEngine = {
      functionName: "distribute",
      args: [
        {
          recipients: [testRecipient1],
          allocations: [1000000],
          totalAllocation: 1000000,
          distributionIncentive: 0,
        },
        zeroAddress,
        testRecipient1,
      ],
      abi: splitV2ABI,
    };

    const request = prepareSplitMulticallsMultipleTargets(
      [testTarget1],
      [functionData],
      base.id,
    );

    expect(request.url).toContain(`/contract/${base.id}/`);
    expect(request.url).toContain(multicallDeployments[base.id]);
  });

  it("should work with Base Sepolia chain ID", () => {
    const functionData: SplitsFunctionDataForEngine = {
      functionName: "distribute",
      args: [
        {
          recipients: [testRecipient1],
          allocations: [1000000],
          totalAllocation: 1000000,
          distributionIncentive: 0,
        },
        zeroAddress,
        testRecipient1,
      ],
      abi: splitV2ABI,
    };

    const request = prepareSplitMulticallsMultipleTargets(
      [testTarget1],
      [functionData],
      baseSepolia.id,
    );

    expect(request.url).toContain(`/contract/${baseSepolia.id}/`);
    expect(request.url).toContain(multicallDeployments[baseSepolia.id]);
  });

  it("should match targets to function data by index", () => {
    const functionData1: SplitsFunctionDataForEngine = {
      functionName: "distribute",
      args: [
        {
          recipients: [testRecipient1],
          allocations: [1000000],
          totalAllocation: 1000000,
          distributionIncentive: 0,
        },
        zeroAddress,
        testRecipient1,
      ],
      abi: splitV2ABI,
    };

    const functionData2: SplitsFunctionDataForEngine = {
      functionName: "distribute",
      args: [
        {
          recipients: [testRecipient2],
          allocations: [1000000],
          totalAllocation: 1000000,
          distributionIncentive: 0,
        },
        zeroAddress,
        testRecipient2,
      ],
      abi: splitV2ABI,
    };

    const request = prepareSplitMulticallsMultipleTargets(
      [testTarget1, testTarget2],
      [functionData1, functionData2],
      baseSepolia.id,
    );

    const calls = request.body.args[0] as Array<{
      target: `0x${string}`;
      callData: `0x${string}`;
    }>;

    // Ensure the first target is paired with first function data
    expect(calls[0].target).toBe(testTarget1);
    // Ensure the second target is paired with second function data
    expect(calls[1].target).toBe(testTarget2);
  });
});
