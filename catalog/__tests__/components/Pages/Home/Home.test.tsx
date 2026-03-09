import { vi } from "vitest";
import { render, screen, renderHook, waitFor } from "@testing-library/react";
import { Store } from "@/store";

import "./matchMedia";
import Home from "@/components/Pages/Home";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

vi.mock("@/components/Pages/Home/styles");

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

describe("Homepage", () => {
  const queryClient = new QueryClient();

  it("renders the homepage", async () => {
    render(
      <QueryClientProvider client={queryClient}>
        <Store>
          <Home />
        </Store>
      </QueryClientProvider>,
    );
    await screen.findByText(/about/i);
    await screen.findByText(/↓/i);
  });
});
