import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4173';

export default defineConfig({
  testDir: './tests',
  use: {
    baseURL,
    channel: process.env.LOWCOST_BROWSER_CHANNEL || undefined,
    viewport: { width: 1440, height: 900 },
  },
  webServer: {
    command: 'npm run build:web && expo serve --port 4173',
    url: baseURL,
  },
});
