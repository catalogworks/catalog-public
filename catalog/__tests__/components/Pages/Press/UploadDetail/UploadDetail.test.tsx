import { vi } from "vitest";
import { graphql, rest } from "msw";
import { setupServer } from "msw/node";
import { render, screen } from "@testing-library/react";
import UploadDetail from "@/components/Pages/Press/UploadDetail/UploadDetail";
import { Store } from "@/store";
import { upload } from "./__fixtures__/__stubs__";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const worker = setupServer(
  rest.get(/checkcontenthash/i, (req, res, ctx) => {
    return res(ctx.json({ result: 0 }));
  }),
  graphql.query("GetTrackByContentHash", (req, res, ctx) => {
    return res(
      ctx.data({
        tracks: [],
      }),
    );
  }),
  graphql.query("GetNFTByContentHash", (req, res, ctx) => {
    return res(
      ctx.data({
        users: [],
      }),
    );
  }),
  graphql.query("GetCNFTsByContentHash", (req, res, ctx) => {
    return res(
      ctx.data({
        users: [],
      }),
    );
  }),
);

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

beforeAll(() => {
  worker.listen();
});

afterAll(() => {
  worker.close();
});

describe("UploadDetail", () => {
  const queryClient = new QueryClient();

  it.skip("renders heading w/ upload title", async () => {
    render(
      <QueryClientProvider client={queryClient}>
        <Store>
          <UploadDetail upload={upload} />
        </Store>
      </QueryClientProvider>,
    );
    await screen.findAllByText(/square red/i);
  });
});
