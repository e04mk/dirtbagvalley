// Build and test config: Vite serves the game, Vitest runs the unit tests.
import { defineConfig } from "vitest/config";

export default defineConfig({
  // Relative base so the static build in dist/ works from any folder or subpath.
  base: "./",
  server: { port: 5173, strictPort: true },
  build: { target: "es2022", assetsInlineLimit: 0 },
  test: {
    include: ["tests/**/*.test.ts", "src/sim/**/*.test.ts"],
    environment: "node",
    passWithNoTests: true,
  },
});
