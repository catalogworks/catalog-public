import { describe, expect, it } from "bun:test";
import type { CRCState } from "../src/queries/getCurrentTokenIdForCRC";
import { createRelease, createTrack, squidward_ } from "./engineUtils";
import { preparePurchaseAlbumWithValue } from "../src/utils/engine/purchaseAlbumWithValue";
import { prepareSetupCRAlbumMulticalls } from "../src/utils/engine/prepareSetupCRAlbumMulticalls";
import { zeroAddress } from "viem";
import { type ContractWriteRequest } from "../src/utils/engine/sendTransaction";
import { TOKEN_SIGNATURE_1, TOKEN_SIGNATURE_2 } from "./engineUtils";
import type { AlbumMintConfiguration } from "../src/utils/engine/albumMintConfiguration";
import { baseSepolia } from "viem/chains";

describe("preparePreAlbumPurchaseMulticalls", async () => {
  it("should prepare multicalls for pre album purchase with no album config and all previous-album tracks purchased", async () => {
    const crcState: CRCState = {
      squidward_,
      releases: [
        createRelease("releaseA", "A", [1, 2, 3], 0, [
          createTrack("1", "track1"),
          createTrack("2", "track2"),
          createTrack("3", "track3"),
        ]),
        createRelease("releaseB", "B", [4, 5], 0, [
          createTrack(null, "track4"),
          createTrack(null, "track5"),
        ]),
      ],
    };

    const albumMintConfiguration: AlbumMintConfiguration = {
      fundsRecipient: zeroAddress,
      tokenIds: [],
      albumPrice: BigInt(1),
    };

    const trackIdsFromPurchasedAlbum = ["track4", "track5"];

    const { tracksToSetup, multicalls } = prepareSetupCRAlbumMulticalls(
      crcState,
      trackIdsFromPurchasedAlbum,
      albumMintConfiguration,
    );

    expect(tracksToSetup.length).toBe(2);

    // we are setting up 2 tracks in release b and setting up the album itself, giving us 3 calls
    // no need to setup the previous album's tracks because they all contain nft_id
    expect(multicalls.length).toBe(3);

    const expectedMulticalls = [
      "0x999fc8b1000000000000000000000000000000000000000000000000000000000000002000000000000000000000000045fc43177eb8d9105d28d13ce95133845a7d163f00000000000000000000000000000000000000000000000000000000000000000cbefc06adfa865937ed6bc11de92e6f6992aa2f3f080c1d66831522af81e36e00000000000000000000000000000000000000000000000000000000000000a000000000000000000000000000000000000000000000000000000000000f4240000000000000000000000000000000000000000000000000000000000000003061723a2f2f4656434e79595438537931686a5254513471476d546f424346544775754a765574584b496a316a4a79547700000000000000000000000000000000",
      "0x999fc8b1000000000000000000000000000000000000000000000000000000000000002000000000000000000000000045fc43177eb8d9105d28d13ce95133845a7d163f00000000000000000000000000000000000000000000000000000000000000000cbefc06adfa865937ed6bc11de92e6f6992aa2f3f080c1d66831522af81e36e00000000000000000000000000000000000000000000000000000000000000a000000000000000000000000000000000000000000000000000000000000f4240000000000000000000000000000000000000000000000000000000000000003061723a2f2f4656434e79595438537931686a5254513471476d546f424346544775754a765574584b496a316a4a79547700000000000000000000000000000000",
      "0xa19478bc00000000000000000000000000000000000000000000000000000000000000200000000000000000000000000000000000000000000000000000000000000001000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000600000000000000000000000000000000000000000000000000000000000000000",
    ] as `0x${string}`[];

    expect(multicalls).toEqual(expectedMulticalls);
  });

  it("should prepare tokens from current album along with the album config", async () => {
    const crcState: CRCState = {
      squidward_,
      releases: [
        createRelease("releaseA", "A", [1, 2, 3], 0, [
          createTrack("1", "track1"),
          createTrack(null, "track2"),
          createTrack(null, "track3"),
        ]),
        createRelease("releaseB", "B", [4, 5], 0, [
          createTrack(null, "track4"),
          createTrack(null, "track5"),
        ]),
        createRelease("releaseC", "C", [6, 7], 0, [
          createTrack(null, "track6"),
          createTrack(null, "track7"),
        ]),
      ],
    };

    const albumMintConfiguration: AlbumMintConfiguration = {
      fundsRecipient: zeroAddress,
      tokenIds: [],
      albumPrice: BigInt(1),
    };

    const trackIdsFromPurchasedAlbum = ["track4", "track5"];

    const { multicalls } = prepareSetupCRAlbumMulticalls(
      crcState,
      trackIdsFromPurchasedAlbum,
      albumMintConfiguration,
    );

    // we are setting up (2+2=4) tracks in release A and B and setting up the album (release B) itself, giving us 5 calls
    expect(multicalls.length).toBe(3);
  });

  it("should avoid setting up album when it exists", async () => {
    const crcState: CRCState = {
      squidward_,
      releases: [
        createRelease("releaseA", "A", [1, 2, 3], 0, [
          createTrack("1", "track1"),
          createTrack(null, "track2"),
          createTrack(null, "track3"),
        ]),
        createRelease("releaseB", "B", [4, 5], 0, [
          createTrack(null, "track4"),
          createTrack(null, "track5"),
        ]),
        createRelease("releaseC", "C", [6, 7], 0, [
          createTrack(null, "track6"),
          createTrack(null, "track7"),
        ]),
      ],
    };

    const trackIdsFromPurchasedAlbum = ["track4", "track5"];

    const { multicalls } = prepareSetupCRAlbumMulticalls(
      crcState,
      trackIdsFromPurchasedAlbum,
      null,
    );

    // we are setting up (2+2=4) tracks in release A and B and skip setting up the album (release B) itself, giving us 4 calls
    expect(multicalls.length).toBe(2);
  });

  it("should correctly collect all the payout addresses", async () => {
    const crcState: CRCState = {
      squidward_,
      releases: [
        createRelease("releaseA", "A", [1, 2, 3], 0, [
          createTrack("1", "track1", "0x1234", TOKEN_SIGNATURE_1),
          createTrack(null, "track2", "0x1234", TOKEN_SIGNATURE_2),
          createTrack(
            null,
            "track3",
            "0x45FC43177EB8D9105d28d13Ce95133845a7D163F",
          ),
        ]),
        createRelease("releaseB", "B", [4, 5], 0, [
          createTrack(
            null,
            "track4",
            "0x45FC43177EB8D9105d28d13Ce95133845a7D163F",
          ),
          createTrack(
            null,
            "track5",
            "0x45FC43177EB8D9105d28d13Ce95133845a7D163F",
          ),
        ]),
        createRelease("releaseC", "C", [6, 7], 0, [
          createTrack(
            null,
            "track6",
            "0x45FC43177EB8D9105d28d13Ce95133845a7D163F",
          ),
          createTrack(
            null,
            "track7",
            "0x45FC43177EB8D9105d28d13Ce95133845a7D163F",
          ),
        ]),
      ],
    };

    const albumMintConfiguration: AlbumMintConfiguration = {
      fundsRecipient: "0xC4adfd0B3925547B6f8bde9cCe25BD5F9e261d31",
      tokenIds: [BigInt(1)],
      albumPrice: BigInt(1),
    };
    const trackIdsFromPurchasedAlbum = ["track4", "track5"];

    const { payoutAddresses } = prepareSetupCRAlbumMulticalls(
      crcState,
      trackIdsFromPurchasedAlbum,
      albumMintConfiguration,
    );

    expect(payoutAddresses).toEqual([
      "0x45FC43177EB8D9105d28d13Ce95133845a7D163F",
      "0xC4adfd0B3925547B6f8bde9cCe25BD5F9e261d31",
    ]);
  });

  it("should fail due to missing token ids", async () => {
    const crcState: CRCState = {
      squidward_,
      releases: [], // no releases (simulating bad state)
    };

    const albumMintConfiguration: AlbumMintConfiguration = {
      fundsRecipient: zeroAddress,
      tokenIds: [],
      albumPrice: BigInt(1),
    };

    const trackIdsFromPurchasedAlbum = ["track4", "track5"];

    expect(() => {
      return prepareSetupCRAlbumMulticalls(
        crcState,
        trackIdsFromPurchasedAlbum,
        albumMintConfiguration,
      );
    }).toThrow();
  });
});

describe("purchaseAlbumWithValue", async () => {
  it("should generate correct thirdweb/engine call for purchasing an album", async () => {
    const res = preparePurchaseAlbumWithValue(
      zeroAddress,
      baseSepolia.id,
      BigInt(1000),
      zeroAddress,
      1,
    );

    const expectedBody = {
      abi: [
        {
          type: "function",
          name: "purchaseAlbumWithValue",
          inputs: [
            { name: "_to", type: "address", internalType: "address" },
            { name: "_albumId", type: "uint256", internalType: "uint256" },
            { name: "_value", type: "uint256", internalType: "uint256" },
            { name: "_ref0", type: "address", internalType: "address" },
            { name: "_ref1", type: "address", internalType: "address" },
          ],
          outputs: [],
          stateMutability: "payable",
        },
      ],
      functionName: "purchaseAlbumWithValue",
      args: [
        "0x0000000000000000000000000000000000000000",
        1000n,
        1000000n,
        "0x0000000000000000000000000000000000000000",
        "0x0000000000000000000000000000000000000000",
      ],
    } as ContractWriteRequest["body"];

    expect(res.body).toEqual(expectedBody);
  });
});
