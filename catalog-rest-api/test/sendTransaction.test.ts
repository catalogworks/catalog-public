import { beforeAll, describe, expect, it } from "bun:test";
import { getCR1155FunctionDataForEngine } from "@catalogworks/cdk-viem/crutils";
import { zeroAddress, type AbiFunction } from "viem";
import {
  extractFunctionFromAbi,
  safeStringify,
  prepareContractWriteForEngine,
  prepareTransactionWriteForEngine,
} from "../src/utils/engine/sendTransaction";

describe("extractFunctionFromAbi", async () => {
  it("it should extract purchaseTokenWithValue", async () => {
    const functionData = getCR1155FunctionDataForEngine(
      "purchaseTokenWithValue",
      [zeroAddress, BigInt(1), BigInt(1), BigInt(1), zeroAddress, zeroAddress],
    );

    const abi = extractFunctionFromAbi(functionData);
    expect(abi.length).toBe(1);
    const abiFunction = abi[0] as AbiFunction;
    expect(abiFunction.name).toBe("purchaseTokenWithValue");
  });

  it("it should extract lzPurchaseTokenWithValue", async () => {
    const functionData = getCR1155FunctionDataForEngine(
      "lzPurchaseTokenWithValue",
      [
        "0x0",
        "0x2",
        zeroAddress,
        BigInt(1),
        BigInt(1),
        zeroAddress,
        zeroAddress,
      ],
    );

    const abi = extractFunctionFromAbi(functionData);
    expect(abi.length).toBe(1);
    const abiFunction = abi[0] as AbiFunction;
    expect(abiFunction.name).toBe("lzPurchaseTokenWithValue");
  });
});

describe("safeStringify", () => {
  it("should convert BigInt args to strings", () => {
    const functionData = getCR1155FunctionDataForEngine(
      "purchaseTokenWithValue",
      [zeroAddress, BigInt(1), BigInt(2), BigInt(3), zeroAddress, zeroAddress],
    );

    const body = {
      abi: extractFunctionFromAbi(functionData),
      functionName: functionData.functionName,
      args: functionData.args,
    };

    const result = safeStringify(body);
    const parsed = JSON.parse(result);

    expect(parsed.args).toEqual([
      zeroAddress,
      "1",
      "2",
      "3",
      zeroAddress,
      zeroAddress,
    ]);
  });

  it("should preserve string and address args", () => {
    const functionData = getCR1155FunctionDataForEngine(
      "purchaseTokenWithValue",
      [zeroAddress, BigInt(1), BigInt(1), BigInt(1), zeroAddress, zeroAddress],
    );

    const body = {
      abi: extractFunctionFromAbi(functionData),
      functionName: functionData.functionName,
      args: functionData.args,
    };

    const result = safeStringify(body);
    const parsed = JSON.parse(result);

    expect(parsed.args[0]).toBe(zeroAddress);
    expect(parsed.args[4]).toBe(zeroAddress);
    expect(parsed.args[5]).toBe(zeroAddress);
  });

  it("should handle large BigInt values", () => {
    const largeValue = BigInt("1000000000000000000"); // 1 ETH in wei
    const functionData = getCR1155FunctionDataForEngine(
      "purchaseTokenWithValue",
      [
        zeroAddress,
        largeValue,
        BigInt(1),
        BigInt(1),
        zeroAddress,
        zeroAddress,
      ],
    );

    const body = {
      abi: extractFunctionFromAbi(functionData),
      functionName: functionData.functionName,
      args: functionData.args,
    };

    const result = safeStringify(body);
    const parsed = JSON.parse(result);

    expect(parsed.args[1]).toBe("1000000000000000000");
  });

  it("should include all body properties in output", () => {
    const functionData = getCR1155FunctionDataForEngine(
      "purchaseTokenWithValue",
      [zeroAddress, BigInt(1), BigInt(1), BigInt(1), zeroAddress, zeroAddress],
    );

    const body = {
      abi: extractFunctionFromAbi(functionData),
      functionName: functionData.functionName,
      args: functionData.args,
    };

    const result = safeStringify(body);
    const parsed = JSON.parse(result);

    expect(parsed).toHaveProperty("abi");
    expect(parsed).toHaveProperty("functionName");
    expect(parsed).toHaveProperty("args");
    expect(parsed.functionName).toBe("purchaseTokenWithValue");
  });

  it("should handle body with txOverrides", () => {
    const functionData = getCR1155FunctionDataForEngine(
      "purchaseTokenWithValue",
      [zeroAddress, BigInt(100), BigInt(1), BigInt(1), zeroAddress, zeroAddress],
    );

    const body = {
      abi: extractFunctionFromAbi(functionData),
      functionName: functionData.functionName,
      args: functionData.args,
      txOverrides: {
        value: "1000000000000000000",
      },
    };

    const result = safeStringify(body);
    const parsed = JSON.parse(result);

    expect(parsed).toHaveProperty("txOverrides");
    expect(parsed.txOverrides.value).toBe("1000000000000000000");
  });

  it("should return valid JSON string", () => {
    const functionData = getCR1155FunctionDataForEngine(
      "purchaseTokenWithValue",
      [zeroAddress, BigInt(1), BigInt(1), BigInt(1), zeroAddress, zeroAddress],
    );

    const body = {
      abi: extractFunctionFromAbi(functionData),
      functionName: functionData.functionName,
      args: functionData.args,
    };

    const result = safeStringify(body);

    expect(() => JSON.parse(result)).not.toThrow();
    expect(typeof result).toBe("string");
  });
});

describe("prepareContractWriteForEngine", () => {
  const testAddress = "0x1234567890123456789012345678901234567890" as `0x${string}`;
  const testChainId = 1;

  beforeAll(() => {
    // Set required environment variables for tests
    process.env.THIRDWEB_BACKEND_WALLET = testAddress;
    process.env.THIRDWEB_ENGINE_ACCESS_TOKEN = "test-token";
  });

  it("should prepare a contract write request with correct structure", () => {
    const functionData = getCR1155FunctionDataForEngine(
      "purchaseTokenWithValue",
      [zeroAddress, BigInt(1), BigInt(1), BigInt(1), zeroAddress, zeroAddress],
    );

    const request = prepareContractWriteForEngine(
      testAddress,
      functionData,
      testChainId,
    );

    expect(request).toHaveProperty("url");
    expect(request).toHaveProperty("headers");
    expect(request).toHaveProperty("body");
  });

  it("should construct correct URL for contract write", () => {
    const functionData = getCR1155FunctionDataForEngine(
      "purchaseTokenWithValue",
      [zeroAddress, BigInt(1), BigInt(1), BigInt(1), zeroAddress, zeroAddress],
    );

    const request = prepareContractWriteForEngine(
      testAddress,
      functionData,
      testChainId,
    );

    expect(request.url).toContain(`/contract/${testChainId}/`);
    expect(request.url).toContain(testAddress);
    expect(request.url).toContain("/write");
  });

  it("should set correct headers", () => {
    const functionData = getCR1155FunctionDataForEngine(
      "purchaseTokenWithValue",
      [zeroAddress, BigInt(1), BigInt(1), BigInt(1), zeroAddress, zeroAddress],
    );

    const request = prepareContractWriteForEngine(
      testAddress,
      functionData,
      testChainId,
    );

    expect(request.headers["Content-Type"]).toBe("application/json");
    expect(request.headers["x-backend-wallet-address"]).toBe(testAddress);
    expect(request.headers.Authorization).toContain("Bearer");
  });

  it("should include function name and args in body", () => {
    const functionData = getCR1155FunctionDataForEngine(
      "purchaseTokenWithValue",
      [zeroAddress, BigInt(1), BigInt(2), BigInt(3), zeroAddress, zeroAddress],
    );

    const request = prepareContractWriteForEngine(
      testAddress,
      functionData,
      testChainId,
    );

    expect(request.body.functionName).toBe("purchaseTokenWithValue");
    expect(request.body.args).toHaveLength(6);
    expect(request.body.abi).toBeDefined();
  });

  it("should handle purchaseTokenForRecipient specially by moving first arg to txOverrides", () => {
    const value = BigInt(1000000000000000000); // 1 ETH
    const functionData = getCR1155FunctionDataForEngine(
      "purchaseTokenForRecipient",
      [value, zeroAddress, BigInt(1), BigInt(1), zeroAddress],
    );

    const request = prepareContractWriteForEngine(
      testAddress,
      functionData,
      testChainId,
    );

    // First arg should be removed from args
    expect(request.body.args).toHaveLength(4);
    expect(request.body.args[0]).toBe(zeroAddress);

    // First arg should appear in txOverrides
    expect(request.body.txOverrides).toBeDefined();
    expect(request.body.txOverrides?.value).toBe(value.toString());
  });

  it("should not have txOverrides for non-purchaseTokenForRecipient functions", () => {
    const functionData = getCR1155FunctionDataForEngine(
      "purchaseTokenWithValue",
      [zeroAddress, BigInt(1), BigInt(1), BigInt(1), zeroAddress, zeroAddress],
    );

    const request = prepareContractWriteForEngine(
      testAddress,
      functionData,
      testChainId,
    );

    expect(request.body.txOverrides).toBeUndefined();
  });

  it("should checksum the contract address", () => {
    const lowercaseAddress =
      "0xabcdef1234567890abcdef1234567890abcdef12" as `0x${string}`;
    const functionData = getCR1155FunctionDataForEngine(
      "purchaseTokenWithValue",
      [zeroAddress, BigInt(1), BigInt(1), BigInt(1), zeroAddress, zeroAddress],
    );

    const request = prepareContractWriteForEngine(
      lowercaseAddress,
      functionData,
      testChainId,
    );

    // URL should contain checksummed address (mixed case)
    expect(request.url).toContain("0xabCDEF1234567890ABcDEF1234567890aBCDeF12");
  });

  it("should handle different chain IDs correctly", () => {
    const functionData = getCR1155FunctionDataForEngine(
      "purchaseTokenWithValue",
      [zeroAddress, BigInt(1), BigInt(1), BigInt(1), zeroAddress, zeroAddress],
    );

    const requestBase = prepareContractWriteForEngine(
      testAddress,
      functionData,
      8453, // Base
    );
    const requestBaseSepolia = prepareContractWriteForEngine(
      testAddress,
      functionData,
      84532, // Base Sepolia
    );

    expect(requestBase.url).toContain("/contract/8453/");
    expect(requestBaseSepolia.url).toContain("/contract/84532/");
  });
});

describe("prepareTransactionWriteForEngine", () => {
  const testAddress = "0x1234567890123456789012345678901234567890" as `0x${string}`;
  const testChainId = 1;

  beforeAll(() => {
    // Set required environment variables for tests
    process.env.THIRDWEB_BACKEND_WALLET = testAddress;
    process.env.THIRDWEB_ENGINE_ACCESS_TOKEN = "test-token";
  });

  it("should prepare a transaction write request with correct structure", () => {
    const toAddress =
      "0xabcdef1234567890abcdef1234567890abcdef12" as `0x${string}`;
    const data = "0x1234" as `0x${string}`;
    const value = "1000000000000000000";

    const request = prepareTransactionWriteForEngine(
      testChainId,
      toAddress,
      data,
      value,
    );

    expect(request).toHaveProperty("url");
    expect(request).toHaveProperty("headers");
    expect(request).toHaveProperty("body");
  });

  it("should construct correct URL for transaction write", () => {
    const toAddress =
      "0xabcdef1234567890abcdef1234567890abcdef12" as `0x${string}`;
    const data = "0x1234" as `0x${string}`;
    const value = "1000000000000000000";

    const request = prepareTransactionWriteForEngine(
      testChainId,
      toAddress,
      data,
      value,
    );

    expect(request.url).toContain(`/backend-wallet/${testChainId}/send-transaction`);
  });

  it("should set correct headers", () => {
    const toAddress =
      "0xabcdef1234567890abcdef1234567890abcdef12" as `0x${string}`;
    const data = "0x1234" as `0x${string}`;
    const value = "1000000000000000000";

    const request = prepareTransactionWriteForEngine(
      testChainId,
      toAddress,
      data,
      value,
    );

    expect(request.headers["Content-Type"]).toBe("application/json");
    expect(request.headers["x-backend-wallet-address"]).toBe(testAddress);
    expect(request.headers.Authorization).toContain("Bearer");
  });

  it("should include transaction details in body", () => {
    const toAddress =
      "0xabcdef1234567890abcdef1234567890abcdef12" as `0x${string}`;
    const data = "0x1234" as `0x${string}`;
    const value = "1000000000000000000";

    const request = prepareTransactionWriteForEngine(
      testChainId,
      toAddress,
      data,
      value,
    );

    expect(request.body.toAddress).toBeDefined();
    expect(request.body.data).toBe(data);
    expect(request.body.value).toBe(value);
  });

  it("should checksum the toAddress", () => {
    const lowercaseAddress =
      "0xabcdef1234567890abcdef1234567890abcdef12" as `0x${string}`;
    const data = "0x1234" as `0x${string}`;
    const value = "1000000000000000000";

    const request = prepareTransactionWriteForEngine(
      testChainId,
      lowercaseAddress,
      data,
      value,
    );

    // toAddress should be checksummed (mixed case)
    expect(request.body.toAddress).toBe(
      "0xabCDEF1234567890ABcDEF1234567890aBCDeF12",
    );
  });

  it("should handle authorizationList when provided", () => {
    const toAddress =
      "0xabcdef1234567890abcdef1234567890abcdef12" as `0x${string}`;
    const data = "0x1234" as `0x${string}`;
    const value = "1000000000000000000";
    const authorizationList = [
      {
        address: testAddress,
        chainId: "0x1",
        nonce: "0x0",
        r: "0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef",
        s: "0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890",
        v: 27,
        yParity: 0,
      },
    ];

    const request = prepareTransactionWriteForEngine(
      testChainId,
      toAddress,
      data,
      value,
      authorizationList,
    );

    expect(request.body.authorizationList).toBeDefined();
    expect(request.body.authorizationList).toHaveLength(1);
    expect(request.body.authorizationList?.[0].address).toBe(testAddress);
  });

  it("should work without authorizationList", () => {
    const toAddress =
      "0xabcdef1234567890abcdef1234567890abcdef12" as `0x${string}`;
    const data = "0x1234" as `0x${string}`;
    const value = "1000000000000000000";

    const request = prepareTransactionWriteForEngine(
      testChainId,
      toAddress,
      data,
      value,
    );

    expect(request.body.authorizationList).toBeUndefined();
  });

  it("should handle different chain IDs correctly", () => {
    const toAddress =
      "0xabcdef1234567890abcdef1234567890abcdef12" as `0x${string}`;
    const data = "0x1234" as `0x${string}`;
    const value = "1000000000000000000";

    const requestBase = prepareTransactionWriteForEngine(
      8453, // Base
      toAddress,
      data,
      value,
    );
    const requestBaseSepolia = prepareTransactionWriteForEngine(
      84532, // Base Sepolia
      toAddress,
      data,
      value,
    );

    expect(requestBase.url).toContain("/backend-wallet/8453/send-transaction");
    expect(requestBaseSepolia.url).toContain("/backend-wallet/84532/send-transaction");
  });

  it("should handle zero value transactions", () => {
    const toAddress =
      "0xabcdef1234567890abcdef1234567890abcdef12" as `0x${string}`;
    const data = "0x1234" as `0x${string}`;
    const value = "0";

    const request = prepareTransactionWriteForEngine(
      testChainId,
      toAddress,
      data,
      value,
    );

    expect(request.body.value).toBe("0");
  });
});
