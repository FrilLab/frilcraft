import { defaultClientConditions, defineConfig } from "vite";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";

/** GitHub Pages serves this repository from https://frillab.github.io/frilcraft/. */
const pagesBase = "/frilcraft/";

export default defineConfig(({ command, isPreview }) => ({
  base: command === "build" || isPreview ? pagesBase : "/",
  plugins: [tailwindcss(), react()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
    // Development edits package source directly. Builds use the package's published entry points.
    ...(command === "serve" && { conditions: ["@frilcraft/source", ...defaultClientConditions] }),
  },
  build: {
    manifest: true,
  },
  optimizeDeps: {
    exclude: ["frilcraft"],
  },
  server: {
    port: 5173,
  },
}));
