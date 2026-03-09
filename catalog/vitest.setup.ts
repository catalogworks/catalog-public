import { vi } from "vitest";

beforeAll(async () => {
  vi.mock("mixpanel-browser", () => ({
    default: {
      time_event() {
        return "foo";
      },
      track() {
        return "bar";
      },
    },
  }));
});
