import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "next/font/local": fileURLToPath(new URL("./src/test-support/next-font-local.ts", import.meta.url)),
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    environment: "node",
    globals: true,
    testTimeout: 30000,
    hookTimeout: 60000,
  },
});
