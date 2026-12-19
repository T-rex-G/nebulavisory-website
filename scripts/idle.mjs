// An active CSS view timeline can report "running" without advancing while the
// viewport is still. Compare progress and Chromium layer paints at rest.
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
    });
    const cdp = await page.context().newCDPSession(page);
    let paints = 0;
    cdp.on('LayerTree.layerPainted', () => paints++);
    await cdp.send('LayerTree.enable');
    await page.goto('http://127.0.0.1:4326/company/');
    await page.evaluate(() => document.fonts.ready);
    const snapshot = () =>
      page.evaluate(() =>
        document
          .getAnimations()
          .filter((a) => a.playState === 'running')
          .map((a) => [a.animationName, a.timeline?.constructor.name, String(a.currentTime)]),
      );
    for (const stage of ['rest', 'away']) {
      if (stage === 'away')
        await page.evaluate(() =>
          scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }),
        );
      await page.waitForTimeout(stage === 'rest' ? 3400 : 1400);
      const before = await snapshot();
      paints = 0;
      await page.waitForTimeout(1800);
      const after = await snapshot();
      console.log(JSON.stringify({ width, height, stage, paints, before, after }));
      assert.deepEqual(after, before);
    }
    await page.close();
  }
} finally {
  await browser.close();
}
