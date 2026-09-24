// Playwright config: starts the dev server and runs the e2e specs in tests/e2e/.
import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests/e2e",
  outputDir: "test-results",
  use: {
    baseURL: "http://localhost:5173",
    browserName: "chromium",
    viewport: { width: 960, height: 720 },
  },
  webServer: {
    command: "npm run dev",
    url: "http://localhost:5173",
    reuseExistingServer: true,
    timeout: 60_000,
  },
});
