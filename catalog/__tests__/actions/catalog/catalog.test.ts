import { vi } from "vitest";
import { setupServer } from "msw/node";
import { rest, graphql } from "msw";
import { mintCatalogTrack } from "@/actions/catalog";
import { upload } from "./__fixtures__/__stubs__";
import * as trackActions from "@/actions/tracks";

const mockEnsureReadOnly = vi.fn();
const mockMint = vi
  .fn()
  .mockResolvedValue({ hash: {}, wait: vi.fn().mockResolvedValue(null) });

vi.mock("@catalogworks/cdk", () => {
  const originalModule = vi.importActual("@catalogworks/cdk");
  return {
    ...originalModule,
    Catalog: vi.fn().mockImplementation(() => {
      return {
        ensureReadOnly: mockEnsureReadOnly,
        mint: mockMint,
      };
    }),
  };
});

const worker = setupServer(
  rest.post(/uploadmetadata/i, (req, res, ctx) =>
    res(ctx.json({ hash: "onetwo" })),
  ),
  rest.post(/createTrack/i, (req, res, ctx) => res(ctx.json({}))),
  rest.get(/getuserproof/i, (req, res, ctx) => res(ctx.json({}))),
  rest.get(/checkcontenthash/i, (req, res, ctx) =>
    res(ctx.json({ result: 0 })),
  ),
  rest.get(/addcontenthash/i, (req, res, ctx) => res(ctx.json({ result: 1 }))),
  graphql.query("GetTokenByMintTx", (req, res, ctx) => res(ctx.data({}))),
);

beforeAll(() => {
  worker.listen();
});

afterAll(() => {
  worker.close();
});

describe("#mint", () => {
  it.skip("generates metadata", async () => {
    const spy = vi.spyOn(trackActions, "uploadMetadataToFilebase");
    await mintCatalogTrack(upload);
    expect(spy).toHaveBeenCalledWith(
      {
        animation_url:
          "ipfs://bafybeiczxfaf3fathi6nlv4hgg67bokurwt2v4ozcnkrr7nnui4ivqn3a4",
        artist: "reef",
        attributes: { artist: "reef" },
        description: "ruff takes",
        duration: 164.624,
        external_url: "https://catalog.works/undefined/ruff-takes-1650483440",
        image:
          "ipfs://bafybeiegjrerkm3e3alzxy2i5w7bmgakddpcl2kdle5haucel7ml3iqnvu",
        losslessAudio:
          "ipfs://bafybeiflcfhfpj7daqogd75xh35e5kbionpeunosxfqwi42ne7nntlpabq",
        mimeType: "audio/wav",
        name: "reef - ruff takes",
        project: {
          artwork: {
            mimeType: "image/png",
            uri: "ipfs://bafybeiegjrerkm3e3alzxy2i5w7bmgakddpcl2kdle5haucel7ml3iqnvu",
          },
          description: "12",
          title: "12",
        },
        title: "ruff takes",
        trackNumber: 12,
        version: "catalog-20220222",
      },
      "0x0d423e07f4b2946ea5590b829636af3218b4c430",
      "ruff-takes-1650483440",
      "ruff takes",
    );
  });
});
