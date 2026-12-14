import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  workers: 1,
  timeout: 30_000,
  reporter: [['list']],
  globalSetup: './tests/e2e/global-setup.mjs',
  webServer: {
    command: 'node tests/e2e/server.mjs',
    url: 'http://localhost:41793/health',
    reuseExistingServer: false,
  },
});
