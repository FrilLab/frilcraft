import { defaultClientConditions } from "vite";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

export default defineConfig({
  plugins: [react()],
  resolve: {
    conditions: ["@frilcraft/source", ...defaultClientConditions],
    alias: {
      "@": fileURLToPath(new URL("./apps/playground/src", import.meta.url)),
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./tests/setup.ts"],
    include: [
      "scripts/**/*.test.mjs",
      "packages/frilcraft/src/**/*.test.ts",
      "packages/frilcraft/src/**/*.test.tsx",
      "apps/playground/src/**/*.test.ts",
      "apps/playground/src/**/*.test.tsx",
    ],
  },
});
