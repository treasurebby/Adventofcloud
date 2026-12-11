/// <reference types="vitest/config" />
import { defineConfig } from "vite";

// JSX is compiled by Vite's built-in Oxc transformer with Preact's runtime,
// so no extra plugin dependency is needed.
export default defineConfig({
  base: "./",
  oxc: {
    jsx: { runtime: "automatic", importSource: "preact" },
  },
  build: {
    target: "es2020",
    outDir: "dist",
  },
  test: {
    include: ["tests/**/*.test.ts"],
    environment: "node",
  },
});
