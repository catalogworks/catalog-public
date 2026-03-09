import { describe, expect, it } from "bun:test";
import type { ContractWriteRequest } from "../src/utils/engine/sendTransaction";
import { prepareLazyPurchaseTokenWithValue } from "../src/utils/engine/lzPurchaseWithValue";
import { ENGINE_HEADERS } from "./engineUtils";
import { baseSepolia } from "viem/chains";

describe("prepareLazyPurchaseTokenWithValue", async () => {
  it("it should generate the correct request for thirdweb/engine", async () => {
    const contractWriteRequest = prepareLazyPurchaseTokenWithValue(
      "0xa5a1788dc730649AC1063C136599cB53A600940b",
      baseSepolia.id,
      "0x4Fe62cA69623Ad1397df73706152c76593b45432",
      0.1,
      {
        id: "trackId",
        title: "the track",
        artist: {
          id: "0x4Fe62cA69623Ad1397df73706152c76593b45432",
        },
        price: 0.1,
        track_signatures: [
          {
            signature: "0xsignature",
            signed_token_data:
              "0x0000000000000000000000000000000000000000000000000000000000000020000000000000000000000000717a0fab10fd6bbd3da745dbcae1b5023705d66a000000000000000000000000717a0fab10fd6bbd3da745dbcae1b5023705d66a8b6e76a1b9d01e25a9d3e641e0684cf16eb604c80b2bfc82fdd1c4c68b8263a700000000000000000000000000000000000000000000000000000000000000c00000000000000000000000000000000000000000000000000000000000107ac00000000000000000000000000000000000000000000000000000000000000002000000000000000000000000000000000000000000000000000000000000003161723a2f2f453366356e414873474b53785a6b64695343724274766a43545a527436644d6e4536726f4134437972557931000000000000000000000000000000",
          },
        ],
      },
    );

    const ENDPOINT = process.env.THIRDWEB_ENGINE_URL as string;
    const expectedRequest: ContractWriteRequest = {
      body: {
        abi: [
          {
            type: "function",
            name: "lzPurchaseTokenWithValue",
            inputs: [
              {
                name: "_data",
                type: "bytes",
                internalType: "bytes",
              },
              {
                name: "_signature",
                type: "bytes",
                internalType: "bytes",
              },
              {
                name: "_recipient",
                type: "address",
                internalType: "address",
              },
              {
                name: "_amount",
                type: "uint256",
                internalType: "uint256",
              },
              {
                name: "_value",
                type: "uint256",
                internalType: "uint256",
              },
              {
                name: "_ref0",
                type: "address",
                internalType: "address",
              },
              {
                name: "_ref1",
                type: "address",
                internalType: "address",
              },
            ],
            outputs: [],
            stateMutability: "payable",
          },
        ],
        functionName: "lzPurchaseTokenWithValue",
        args: [
          "0x0000000000000000000000000000000000000000000000000000000000000020000000000000000000000000717a0fab10fd6bbd3da745dbcae1b5023705d66a000000000000000000000000717a0fab10fd6bbd3da745dbcae1b5023705d66a8b6e76a1b9d01e25a9d3e641e0684cf16eb604c80b2bfc82fdd1c4c68b8263a700000000000000000000000000000000000000000000000000000000000000c00000000000000000000000000000000000000000000000000000000000107ac00000000000000000000000000000000000000000000000000000000000000002000000000000000000000000000000000000000000000000000000000000003161723a2f2f453366356e414873474b53785a6b64695343724274766a43545a527436644d6e4536726f4134437972557931000000000000000000000000000000",
          "0xsignature",
          "0x4Fe62cA69623Ad1397df73706152c76593b45432",
          1n,
          100000n,
          "0x0000000000000000000000000000000000000000",
          "0x0000000000000000000000000000000000000000",
        ],
      },
      headers: ENGINE_HEADERS,
      url: `${ENDPOINT}/contract/84532/0xa5a1788dc730649AC1063C136599cB53A600940b/write`,
    };

    expect(expectedRequest).toEqual(contractWriteRequest);
  });
});
