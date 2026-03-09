import { vi } from "vitest";
import { graphql } from "msw";
import { setupServer } from "msw/node";
import restoreNFT from "@/pages/api/restoreNFT";

const insertTracksOneResponse = {
  insert_tracks_one: {
    id: "01fb6bb2-bc90-4cb4-82d2-3aa5aa0d96ad",
    title: "RECTANGULAR DITHER",
    description: "RECTANGULAR DITHER /// RECTANGULAR DITHER",
    nft_id: "5166",
    ipfs_hash_audio:
      "bafybeihp73i3bursadd3nff4xwwbxlg6rc5fg4mcs2hckuzy4loy4xuyra",
    ipfs_hash_lossy_audio:
      "bafybeiehkotxkq37hat2jyoqgg6aczicsmvhys4ebh6cctxof5xdytbase",
    ipfs_hash_lossy_artwork:
      "bafybeihi4t6q5fsnz44a32vlnkttvgchblw54pmmxpahocaf35tjv6voya",
    ipfs_hash_artwork:
      "bafybeidmvum5cvacrtgyzkyucnslngmkta4jgsegmxleynt3z4djfr67u4",
    ipfs_hash_metadata:
      "bafybeicbm5z6qf5za2kahvdcfmuevn7aed63xs6rjfht635cuk76kfxgny",
    nft_content_hash:
      "0xc4d53fb49a111b85ff45548af7b92f8cefe2f2544efe8d98577f89aac2dca0b4",
    nft_metadata_hash:
      "0xbfd24f2042f4c6d26c412a9bbff745f19a76adf5ac189509dbe1e9fad24cdeb8",
    artist_fee: 21,
    created_at: "2021-12-08T17:28:32.973339+00:00",
    duration: 9.665,
    artist: {
      id: "0x0d423e07f4b2946ea5590b829636af3218b4c430",
      name: "reef",
      handle: "reef",
    },
    track_number: null,
    project_title: null,
    project_notes: null,
    short_url: "rectangular-dither",
    mime_type: "audio/wav",
  },
};

const worker = setupServer(
  graphql.query("GetTrackByContentHash", (req, res, ctx) => {
    return res(
      ctx.data({
        data: {
          tracks: [],
        },
      }),
    );
  }),
  graphql.query("GetNFTByContentHash", (req, res, ctx) => {
    return res(
      ctx.data({
        medias: [
          {
            contentHash:
              "0xc4d53fb49a111b85ff45548af7b92f8cefe2f2544efe8d98577f89aac2dca0b4",
            contentURI:
              "https://ipfs.io/ipfs/bafybeihp73i3bursadd3nff4xwwbxlg6rc5fg4mcs2hckuzy4loy4xuyra",
            createdAtBlockNumber: "9775966",
            createdAtTimestamp: "1638923347",
            creator: {
              id: "0x0d423e07f4b2946ea5590b829636af3218b4c430",
            },
            creatorBidShare: "21000000000000000000",
            currentAsk: null,
            currentBids: [],
            id: "5166",
            inactiveBids: [],
            metadataHash:
              "0xbfd24f2042f4c6d26c412a9bbff745f19a76adf5ac189509dbe1e9fad24cdeb8",
            metadataURI:
              "https://ipfs.io/ipfs/bafybeicbm5z6qf5za2kahvdcfmuevn7aed63xs6rjfht635cuk76kfxgny",
            owner: {
              id: "0x0d423e07f4b2946ea5590b829636af3218b4c430",
            },
            ownerBidShare: "79000000000000000000",
            prevOwner: {
              id: "0x0d423e07f4b2946ea5590b829636af3218b4c430",
            },
            prevOwnerBidShare: "0",
            reserveAuctions: [],
          },
        ],
      }),
    );
  }),
  graphql.mutation("CreateTrackDeleteUpload", (req, res, ctx) => {
    return res(ctx.data(insertTracksOneResponse));
  }),
);

vi.mock("utils/catalog", () => {
  const nftRes = {
    id: "5166",
    contentHash:
      "0xc4d53fb49a111b85ff45548af7b92f8cefe2f2544efe8d98577f89aac2dca0b4",
    metadataURI:
      "ipfs://bafybeicbm5z6qf5za2kahvdcfmuevn7aed63xs6rjfht635cuk76kfxgny",
    createdAtBlockNumber: "10619456",
    createdAtTimestamp: "1651697110",
  };

  return {
    getCnftByContentHash: vi.fn().mockReturnValue(nftRes),
  };
});

vi.mock("utils/api/redis", () => {
  return {
    redisClient: {
      srem: vi.fn().mockReturnValue(true),
    },
  };
});

beforeAll(() => {
  worker.listen();
});

afterAll(() => {
  worker.close();
});

describe("api/restoreNFT", () => {
  it.skip("runs", async () => {
    const res = {
      status: () => {},
      json: vi.fn(),
    };
    await restoreNFT(
      // @ts-ignore
      {
        headers: {},
        method: "POST",
        body: JSON.stringify({
          contentHash:
            "0xc4d53fb49a111b85ff45548af7b92f8cefe2f2544efe8d98577f89aac2dca0b4",
          upload: {
            id: "9ad37575-2108-4d3f-b686-f3dfeaee76e2",
            artist: {
              id: "0x0d423e07f4b2946ea5590b829636af3218b4c430",
              name: "reef",
              handle: "reef",
            },
            artist_fee: 21,
            artist_id: "0x0d423e07f4b2946ea5590b829636af3218b4c430",
            artwork_mime_type: "image/png",
            content_hash:
              "0xc4d53fb49a111b85ff45548af7b92f8cefe2f2544efe8d98577f89aac2dca0b4",
            created_at: "2021-12-08T00:28:37.281982+00:00",
            description: "RECTANGULAR DITHER /// RECTANGULAR DITHER",
            duration: 9.665,
            ipfs_hash_artwork:
              "bafybeidmvum5cvacrtgyzkyucnslngmkta4jgsegmxleynt3z4djfr67u4",
            ipfs_hash_audio:
              "bafybeihp73i3bursadd3nff4xwwbxlg6rc5fg4mcs2hckuzy4loy4xuyra",
            ipfs_hash_lossy_artwork:
              "bafybeihi4t6q5fsnz44a32vlnkttvgchblw54pmmxpahocaf35tjv6voya",
            ipfs_hash_lossy_audio:
              "bafybeiehkotxkq37hat2jyoqgg6aczicsmvhys4ebh6cctxof5xdytbase",
            mime_type: "audio/wav",
            short_url: "rectangular-dither",
            slug: "rectangular-dither-1638923310",
            title: "RECTANGULAR DITHER",
            updated_at: "2021-12-08T00:28:37.281982+00:00",
            track_number: null,
            project_title: "",
            project_notes: "",
            tags: "",
          },
        }),
      } as any,
      res as any,
    );
    const { insert_tracks_one } = insertTracksOneResponse;
    expect(res.json).toHaveBeenCalledWith(insert_tracks_one);
  });
});

export {};
