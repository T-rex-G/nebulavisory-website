import process from 'node:process';
import { defineConfig } from '@playwright/test';
const baseURL = 'http://127.0.0.1:4326';
export default defineConfig({
  testDir: 'tests',
  workers: 3,
  use: { baseURL, reducedMotion: 'reduce' },
  webServer: {
    command: 'node tests/serve.mjs',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    {
      name: 'chromium',
      use: {
        browserName: 'chromium',
        launchOptions: { executablePath: process.env.CHROMIUM_PATH },
      },
    },
    { name: 'firefox', use: { browserName: 'firefox' } },
    {
      name: 'webkit',
      use: {
        browserName: 'webkit',
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
});
