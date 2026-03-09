/// <reference types="vitest" />

import { defineConfig } from "vitest/config";
import graphql from "@rollup/plugin-graphql";
import react from "@vitejs/plugin-react";

const alias = {
  "@/actions": "/src/actions",
  "@/components": "/src/components",
  "@/constants": "/src/constants",
  "@/gql": "/src/gql",
  "@/hooks": "/src/hooks",
  "@/pages": "/src/pages",
  "@/store": "/src/store",
  "@/types": "/src/types",
  "@/utils": "/src/utils",
};
export default defineConfig({
  resolve: {
    alias,
  },
  plugins: [
    // @ts-ignore
    graphql(),
    react({
      babel: {
        babelrc: true,
      },
    }),
  ],
  test: {
    coverage: {
      provider: "istanbul",
      reportsDirectory: "coverage",
      reporter: ["lcov", "text-summary"],
    },
    exclude: [
      "<rootDir>/node_modules/",
      "<rootDir>/.next/",
      "(.*stubs.*)",
      "__assertions__",
    ],
    environment: "jsdom",
    globals: true,
    restoreMocks: true,
    setupFiles: ["vitest.setup.ts"],
    globalSetup: ["vitest.globalSetup.ts"],
  },
});
