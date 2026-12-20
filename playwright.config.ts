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
        // LCD subpixel smoothing adds panel-specific RGB fringes to neutral
        // glyphs. Keep screenshot colors independent of the host's fontconfig.
        launchOptions: {
          executablePath: process.env.CHROMIUM_PATH,
          args: ['--disable-lcd-text'],
        },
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
