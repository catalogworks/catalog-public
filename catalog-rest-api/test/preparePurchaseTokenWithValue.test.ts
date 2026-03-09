import { describe, expect, it } from "bun:test";
import type { ContractWriteRequest } from "../src/utils/engine/sendTransaction";
import { preparePurchaseTokenWithValue } from "../src/utils/engine/purchaseTokenWithValue";
import { zeroAddress } from "viem";
import { baseSepolia } from "viem/chains";

describe("preparePurchaseTokenWithValue", async () => {
  it("it should generate the correct request for thirdweb/engine", async () => {
    const contractWriteRequest = preparePurchaseTokenWithValue(
      "0xa5a1788dc730649AC1063C136599cB53A600940b",
      baseSepolia.id,
      1,
      "0x4Fe62cA69623Ad1397df73706152c76593b45432",
      0.1,
    );

    const ENDPOINT = process.env.THIRDWEB_ENGINE_URL as string;
    const TOKEN = process.env.THIRDWEB_ENGINE_ACCESS_TOKEN as string;
    const expectedRequest: ContractWriteRequest = {
      body: {
        abi: [
          {
            type: "function",
            name: "purchaseTokenWithValue",
            inputs: [
              { name: "_to", type: "address", internalType: "address" },
              { name: "_tokenid", type: "uint256", internalType: "uint256" },
              { name: "_amount", type: "uint256", internalType: "uint256" },
              { name: "_value", type: "uint256", internalType: "uint256" },
              { name: "_ref0", type: "address", internalType: "address" },
              { name: "_ref1", type: "address", internalType: "address" },
            ],
            outputs: [],
            stateMutability: "payable",
          },
        ],
        functionName: "purchaseTokenWithValue",
        args: [
          "0x4Fe62cA69623Ad1397df73706152c76593b45432",
          1n,
          1n,
          100000n,
          zeroAddress,
          zeroAddress,
        ],
      },
      headers: {
        "Content-Type": "application/json",
        "x-backend-wallet-address": process.env
          .THIRDWEB_BACKEND_WALLET as `0x${string}`,
        Authorization: `Bearer ${TOKEN}`,
      },
      url: `${ENDPOINT}/contract/84532/0xa5a1788dc730649AC1063C136599cB53A600940b/write`,
    };

    expect(expectedRequest).toEqual(contractWriteRequest);
  });
});
