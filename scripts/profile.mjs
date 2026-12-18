// Run against npm run review. Each isolated context loads one visit.
// No frame poller during the idle and offscreen windows.
import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  for (const [width, height, dpr] of [
    [390, 844, 2],
    [1440, 900, 1],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      deviceScaleFactor: dpr,
      isMobile: dpr === 2,
      reducedMotion: 'no-preference',
    });
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Performance.enable');
    const metrics = async () =>
      Object.fromEntries(
        (await cdp.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]),
      );
    await page.addInitScript(() => {
      window.framesSeen = 0;
      window.changes = 0;
      window.shifts = 0;
      window.lcp = 0;
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) if (!e.hadRecentInput) window.shifts += e.value;
      }).observe({ type: 'layout-shift', buffered: true });
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) window.lcp = e.startTime;
      }).observe({ type: 'largest-contentful-paint', buffered: true });
      // Only count frames requested by the page itself.
      const raf = window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame = (cb) =>
        raf((t) => {
          window.framesSeen++;
          cb(t);
        });
      document.addEventListener('DOMContentLoaded', () => {
        new MutationObserver((entries) => {
          window.changes += entries.length;
        }).observe(document.querySelector('#research'), { subtree: true, attributes: true });
      });
    });
    await page.goto('http://127.0.0.1:4326/');
    await page.evaluate(() => document.fonts.ready);
    const readings = async () => page.evaluate(() => [window.changes, window.framesSeen]);
    async function sample(phase, ms) {
      const [mut, raf] = await readings();
      const start = await metrics();
      await page.waitForTimeout(ms);
      const end = await metrics();
      const [changes, callbacks] = await readings();
      const task =
        (100 * (end.TaskDuration - start.TaskDuration)) / (end.Timestamp - start.Timestamp);
      console.log(
        JSON.stringify({
          width,
          phase,
          ms,
          taskPercent: +task.toFixed(2),
          layout: end.LayoutCount - start.LayoutCount,
          heapMiB: +(end.JSHeapUsedSize / 1048576).toFixed(2),
          changes: changes - mut,
          callbacks: callbacks - raf,
        }),
      );
      if (phase !== 'active') assert.equal(changes, mut);
    }
    await sample('active', 7500);
    console.log(
      JSON.stringify(
        await page.evaluate(() => ({
          KiB: Math.round(
            ['navigation', 'resource']
              .flatMap((type) => performance.getEntriesByType(type))
              .reduce((sum, item) => sum + item.encodedBodySize, 0) / 1024,
          ),
          CLS: +window.shifts.toFixed(4),
          LCP: window.lcp,
          processorCount: navigator.hardwareConcurrency,
          artwork: performance
            .getEntriesByType('resource')
            .filter((r) => r.name.endsWith('.webp'))
            .map((r) => r.name.split('/').pop()),
        })),
      ),
    );
    await page.waitForSelector('#motion[aria-label="Pause motion"]');
    await page.waitForTimeout(3000);
    await sample('settled', 12000);
    await page.click('#motion');
    await page.waitForTimeout(600);
    await page.click('#overview .button-light');
    await page.waitForTimeout(4300);
    await sample('offscreen', 5500);
    await page.close();
  }
} finally {
  await browser.close();
}
