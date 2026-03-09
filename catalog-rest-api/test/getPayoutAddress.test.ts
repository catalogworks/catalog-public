import { describe, expect, it } from "bun:test";
import { collectPayoutAddressesFromSignatures } from "../src/utils/engine/getPayoutAddress";
import {
  ALBUM_SIGNATURE_1,
  ALBUM_SIGNATURE_2,
  TOKEN_SIGNATURE_1,
  TOKEN_SIGNATURE_2,
} from "./engineUtils";

describe("collectPayoutAddressesFromSignatures", async () => {
  it("it should extract payout addresses from token config signatures", async () => {
    const payoutAddresses = collectPayoutAddressesFromSignatures([
      TOKEN_SIGNATURE_1,
      TOKEN_SIGNATURE_2,
    ]);
    const expected: `0x${string}`[] = [
      "0xB567b28339eBf734a88836e033D1C9D134df26a2",
      "0xC4adfd0B3925547B6f8bde9cCe25BD5F9e261d31",
    ];

    expect(payoutAddresses).toEqual(expected);
  });

  it("it should extract payout addresses from album config signatures", async () => {
    const payoutAddresses = collectPayoutAddressesFromSignatures([
      ALBUM_SIGNATURE_1,
      ALBUM_SIGNATURE_2,
    ]);
    const expected: `0x${string}`[] = [
      "0xB8F3f2ea18369D5Da10ecDbBa149DF44A3CcD5c1",
      "0xaAd2A6D47Ad08fe67d54c5ad51f6C07Bcd96B78c",
    ];
    expect(payoutAddresses).toEqual(expected);
  });
});
