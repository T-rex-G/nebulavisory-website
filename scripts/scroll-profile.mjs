// Exercise the live sticky field with a constant six-second native scroll.
// Count browser scheduling opportunities separately from the quiet interval.
import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  for (const [width, height] of [
    [390, 844],
    [1440, 900],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      deviceScaleFactor: width === 390 ? 2 : 1,
      isMobile: width === 390,
      reducedMotion: 'no-preference',
    });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const session = await page.context().newCDPSession(page);
    await session.send('Performance.enable');
    const read = async () =>
      Object.fromEntries(
        (await session.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]),
      );
    const cost = (a, b) =>
      +((100 * (b.TaskDuration - a.TaskDuration)) / (b.Timestamp - a.Timestamp)).toFixed(2);
    await page.addInitScript(() => {
      window.calls = 0;
      const raf = window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame = (fn) =>
        raf((t) => {
          window.calls++;
          fn(t);
        });
    });
    await page.goto('http://127.0.0.1:4326/');
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() =>
      document.querySelector('#research').scrollIntoView({ behavior: 'instant' }),
    );
    await page.waitForTimeout(750);
    const start = await read();
    const motion = await page.evaluate(async () => {
      const rect = document.querySelector('#assurance').getBoundingClientRect();
      const from = scrollY,
        distance = rect.top + rect.height / 2 - innerHeight * (innerWidth < 721 ? 0.715 : 0.5);
      const gaps = [];
      const labels = new Set();
      await new Promise((resolve) => {
        let origin, previous;
        function drive(now) {
          origin ??= now;
          const phase = Math.min(1, (now - origin) / 6000);
          if (previous) gaps.push(now - previous);
          previous = now;
          window.scrollTo({ top: from + phase * distance, behavior: 'instant' });
          labels.add(document.querySelector('.stage [aria-current]')?.textContent);
          if (phase < 1) requestAnimationFrame(drive);
          else resolve();
        }
        requestAnimationFrame(drive);
      });
      gaps.sort((a, b) => a - b);
      return {
        intervals: gaps.length,
        p95ms: +gaps[Math.floor(0.95 * gaps.length)].toFixed(1),
        over50ms: gaps.filter((t) => t > 50).length,
        chapters: [...labels],
      };
    });
    const finish = await read();
    await page.waitForTimeout(3500);
    const before = await page.evaluate(() => window.calls);
    await page.waitForTimeout(4000);
    const quiet = await page.evaluate((n) => window.calls - n, before);
    console.log(
      JSON.stringify({ width, scrollTaskPercent: cost(start, finish), ...motion, quiet }),
    );
    assert.deepEqual(errors, []);
    assert.deepEqual(motion.chapters, ['01', '02', '03', '04']);
    assert.equal(quiet, 0);
    await page.close();
  }
} finally {
  await browser.close();
}
