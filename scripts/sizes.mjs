// Report route-specific response bodies and WebP selections without proxy compression.
import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const origin = 'http://127.0.0.1:4326';
try {
  for (const [width, height, dpr] of [
    [390, 844, 2],
    [1440, 900, 1],
  ]) {
    for (const route of [
      '/technology/',
      '/research/',
      '/company/',
      '/trust/',
      '/contact/',
      '/early-access/',
      '/404.html',
    ]) {
      const page = await browser.newPage({
        viewport: { width, height },
        deviceScaleFactor: dpr,
        isMobile: dpr === 2,
        hasTouch: dpr === 2,
      });
      const urls = [];
      page.on('request', (request) => urls.push(request.url()));
      await page.goto(origin + route);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(800);
      const body = await page.evaluate(() => {
        const entries = [
          ...performance.getEntriesByType('navigation'),
          ...performance.getEntriesByType('resource'),
        ];
        return {
          kiB: Math.round(entries.reduce((total, r) => total + r.encodedBodySize, 0) / 1024),
          art: entries.filter((r) => r.name.endsWith('webp')).map((r) => r.name.split('/').at(-1)),
        };
      });
      // Report the additional cost to readers who explore every topic separately.
      const deferred = await page.evaluate(async () => {
        const before = new Set(performance.getEntriesByType('resource').map((r) => r.name));
        for (const image of document.querySelectorAll('img[loading=lazy]')) {
          image.scrollIntoView({ behavior: 'instant' });
          await image.decode();
        }
        return performance
          .getEntriesByType('resource')
          .filter((r) => !before.has(r.name))
          .map((r) => [r.name.split('/').at(-1), r.encodedBodySize]);
      });
      assert.ok(urls.every((url) => url.startsWith(origin + '/')));
      console.log(JSON.stringify({ route, width, height, dpr, ...body, deferred }));
      await page.close();
    }
  }
} finally {
  await browser.close();
}
