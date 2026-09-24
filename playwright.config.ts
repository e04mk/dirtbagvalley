// Playwright config: starts the dev server and runs the e2e specs in tests/e2e/.
// Set DV_PORT to run on another port, so two people's runs don't share (and kill) one server.
import { defineConfig } from '@playwright/test';

const port = Number(process.env.DV_PORT ?? 5173);

export default defineConfig({
  testDir: 'tests/e2e',
  outputDir: 'test-results',
  use: {
    baseURL: `http://localhost:${port}`,
    browserName: 'chromium',
    viewport: { width: 960, height: 720 },
  },
  webServer: {
    command: `DV_NO_HMR=1 npx vite --port ${port} --strictPort`,
    url: `http://localhost:${port}`,
    reuseExistingServer: true,
    timeout: 60_000,
  },
});
