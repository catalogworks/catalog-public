import { vi } from "vitest";
import { act } from "react-dom/test-utils";
import { render, screen } from "@testing-library/react";
import { graphql } from "msw";
import { setupServer } from "msw/node";
import { Store } from "@/store";
import TrackDetail from "@/components/Pages/TrackDetail";
import { NFTs, GetUsersFromAddressesResponse } from "./__fixtures__/__stubs__";

vi.mock("next/router", () => ({
  useRouter() {
    return {
      route: "/",
      pathname: "",
      query: "",
      asPath: "",
    };
  },
}));

const worker = setupServer(
  graphql.query("GetUsersFromAddresses", (req, res, ctx) => {
    return res(ctx.data(GetUsersFromAddressesResponse));
  }),
);

beforeAll(() => {
  worker.listen();
});

afterAll(() => {
  worker.close();
});

describe.each`
  contract_address
  ${"0x775B572e0CEB816625Af9779Bb686A8b47975876"}
  ${"0x7C2668BD0D3c050703CEcC956C11Bd520c26f7d4"}
`("NFT with auction", ({ contract_address }) => {
  beforeEach(() => {
    worker.use(
      graphql.query("GetTokenById", (req, res, ctx) => {
        return res.once(
          ctx.data(
            NFTs[req.body.variables.tokenContractAddress].GetTokenByIdResponse,
          ),
        );
      }),
    );
  });
  it.skip("renders auction info", async () => {
    await act(async () => {
      render(
        <Store>
          <TrackDetail foundTrack={NFTs[contract_address].track} />
        </Store>,
      );
      await screen.findByText(/auction info/i);
    });
  });
});
