// Upper-level feedback timing in the compiled review site, including input
// dispatch and two RAF boundaries. No instrumentation is shipped to visitors.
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
      hasTouch: dpr === 2,
    });
    for (const [path, selector] of [
      ['technology', '.pins'],
      // Center taps on an open sphere select a volume. Use the stable, named toggle for reversals.
      ['company', '.toggle-core'],
    ]) {
      await page.goto('http://127.0.0.1:4326/' + path + '/');
      await page.evaluate(() => document.fonts.ready);
      const target = page.locator(selector);
      await target.scrollIntoViewIfNeeded();
      await page.waitForTimeout(path === 'company' ? 3000 : 1200);
      const samples = [];
      await target.evaluate((el) => {
        el.addEventListener('click', (e) => {
          window.result = new Promise((resolve) =>
            requestAnimationFrame(() =>
              requestAnimationFrame((t) => resolve(Math.round(t - e.timeStamp))),
            ),
          );
        });
      });
      for (let i = 0; i < 6; i++) {
        const index = (i + 1) % 3;
        const control = path === 'technology' ? target.locator('button').nth(index) : target;
        if (dpr === 2) await control.tap();
        else await control.click();
        const duration = await page.evaluate(() => window.result);
        assert.ok(Number.isFinite(duration));
        samples.push(duration);
        if (path === 'technology')
          assert.equal(
            await page.locator('.pins [aria-pressed="true"]').getAttribute('aria-controls'),
            'area-' + index,
          );
        else {
          const opened = String(i % 2 === 0);
          assert.equal(await target.getAttribute('aria-expanded'), opened);
          assert.equal(await page.locator('.boundary').getAttribute('aria-pressed'), opened);
        }
        await page.waitForTimeout(270);
      }
      await page.waitForTimeout(2100);
      const active = await page.evaluate(() =>
        document
          .getAnimations()
          .filter((a) => a.playState === 'running')
          .map((a) => a.animationName),
      );
      console.log(JSON.stringify({ width, height, dpr, path, samples, active }));
    }
    await page.close();
  }
} finally {
  await browser.close();
}
