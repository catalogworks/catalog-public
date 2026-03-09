import { describe, expect, it } from "bun:test";
import { splitSignature } from "../src/utils/engine/splitSignature";

describe("splitSignature", () => {
  it("should split a valid signature with v=27", () => {
    const signature =
      "0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef1b" as `0x${string}`;

    const result = splitSignature(signature);

    expect(result).toEqual({
      r: "0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef",
      s: "0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef",
      v: 27,
    });
  });

  it("should split a valid signature with v=28", () => {
    const signature =
      "0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef12345678901c" as `0x${string}`;

    const result = splitSignature(signature);

    expect(result).toEqual({
      r: "0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890",
      s: "0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890",
      v: 28,
    });
  });

  it("should handle uppercase hex characters", () => {
    const signature =
      "0xABCDEF1234567890ABCDEF1234567890ABCDEF1234567890ABCDEF1234567890ABCDEF1234567890ABCDEF1234567890ABCDEF1234567890ABCDEF12345678901B" as `0x${string}`;

    const result = splitSignature(signature);

    expect(result).toEqual({
      r: "0xABCDEF1234567890ABCDEF1234567890ABCDEF1234567890ABCDEF1234567890",
      s: "0xABCDEF1234567890ABCDEF1234567890ABCDEF1234567890ABCDEF1234567890",
      v: 27,
    });
  });

  it("should throw error for signature that is too short", () => {
    const signature = "0x123456" as `0x${string}`;

    expect(() => splitSignature(signature)).toThrow("Invalid signature length");
  });

  it("should throw error for signature that is too long", () => {
    const signature =
      "0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef1bextra" as `0x${string}`;

    expect(() => splitSignature(signature)).toThrow("Invalid signature length");
  });

  it("should throw error for signature with invalid hex characters", () => {
    const signature =
      "0xGGGG567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef1b" as `0x${string}`;

    expect(() => splitSignature(signature)).toThrow("Invalid signature format");
  });

  it("should throw error for invalid v value (not 27 or 28)", () => {
    // v = 0x1a = 26
    const signature =
      "0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef1a" as `0x${string}`;

    expect(() => splitSignature(signature)).toThrow("Invalid v value");
  });

  it("should throw error for another invalid v value", () => {
    // v = 0x1d = 29
    const signature =
      "0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef1d" as `0x${string}`;

    expect(() => splitSignature(signature)).toThrow("Invalid v value");
  });

  it("should correctly parse r component from signature", () => {
    const signature =
      "0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff1b" as `0x${string}`;

    const result = splitSignature(signature);

    expect(result.r).toBe(
      "0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    );
  });

  it("should correctly parse s component from signature", () => {
    const signature =
      "0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff1b" as `0x${string}`;

    const result = splitSignature(signature);

    expect(result.s).toBe(
      "0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff",
    );
  });
});
