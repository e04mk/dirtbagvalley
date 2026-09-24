// Build and test config: Vite serves the game, Vitest runs the unit tests.
import { defineConfig } from "vitest/config";

export default defineConfig({
  // Relative base so the static build in dist/ works from any folder or subpath.
  base: "./",
  server: {
    port: 5173,
    strictPort: true,
    // Playwright sets DV_NO_HMR so edits made during a test run don't reload the page mid-test.
    hmr: process.env.DV_NO_HMR ? false : undefined,
  },
  // Phaser alone is about 1.2 MB, so the default 500 kB chunk warning would always fire.
  build: { target: "es2022", assetsInlineLimit: 0, chunkSizeWarningLimit: 2000 },
  test: {
    include: ["tests/**/*.test.ts", "src/sim/**/*.test.ts"],
    environment: "node",
    passWithNoTests: true,
  },
});
