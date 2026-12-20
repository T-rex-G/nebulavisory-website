// Supplement the cross-engine CSS and touch-control tests with emulated Chromium
// touch input over the drawing. Requires the local review server.
import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  for (const opened of [false, true]) {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      hasTouch: true,
      isMobile: true,
      reducedMotion: 'reduce',
    });
    await page.goto('http://127.0.0.1:4326/company/');
    const button = page.locator('.boundary');
    await button.waitFor();
    if (opened) await button.tap();
    const cdp = await page.context().newCDPSession(page);
    const box = await button.boundingBox();
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    const scale = () => page.evaluate(() => visualViewport.scale);
    const before = await scale();
    for (let n = 0; n <= 15; n++) {
      await cdp.send('Input.dispatchTouchEvent', {
        type: n === 0 ? 'touchStart' : n === 15 ? 'touchEnd' : 'touchMove',
        touchPoints:
          n === 15
            ? []
            : [-1, 1].map((sign, i) => ({
                x: x + sign * (22 + n * 4),
                y: y + sign * 3,
                id: i + 1,
              })),
      });
      await page.waitForTimeout(42);
    }
    await page.waitForTimeout(360);
    const after = await scale();
    assert.ok(after > before * 1.15);
    assert.equal(await button.getAttribute('aria-pressed'), String(opened));
    console.log(JSON.stringify({ opened, before, after }));
    await page.close();
  }
} finally {
  await browser.close();
}
