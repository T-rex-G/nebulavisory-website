// Requires the local review server. All images come from the prototype itself.
import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  let page = await browser.newPage({ deviceScaleFactor: 1, reducedMotion: 'reduce' });
  const exportPage = await browser.newPage();
  const ids = ['iris', 'trace', 'formation'];
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
  ]) {
    if (width < 400) {
      await page.close();
      page = await browser.newPage({ deviceScaleFactor: 2, reducedMotion: 'reduce' });
    }
    await page.setViewportSize({ width, height });
    for (const [i, id] of ids.entries()) {
      if (width < 400 && i === 0) continue;
      await page.goto('http://127.0.0.1:4326/#' + id);
      const scene = page.locator('#' + id);
      await scene.waitFor();
      await page.evaluate(() => document.fonts.ready);
      if (i) {
        const canvas = scene.locator('.rendered canvas');
        await canvas.waitFor();
        const url = await canvas.evaluate((el) => el.toDataURL('image/webp', 0.905));
        writeFileSync(
          'public/art/' + id + (width < 400 ? '-small' : '') + '.webp',
          Buffer.from(url.split(',')[1], 'base64'),
        );
      }
      if (width < 400) continue;
      // The comparison previews show a crop of each motion study with controls removed.
      const clip = [
        { x: 310, y: 0, width: 820, height: 460 },
        { x: 0, y: 327, width: 1440, height: 357 },
        { x: 645, y: 95, width: 790, height: 575 },
      ][i];
      const controls = scene.locator('.art-button,.iris-copy');
      await controls.evaluateAll((els) => els.forEach((el) => (el.style.visibility = 'hidden')));
      const snapshot = await page.screenshot({ clip });
      await controls.evaluateAll((els) =>
        els.forEach((el) => el.style.removeProperty('visibility')),
      );
      const img = await exportPage.evaluate(async (encoded) => {
        const source = new Image();
        source.src = 'data:image/png;base64,' + encoded;
        await source.decode();
        const c = document.createElement('canvas');
        c.width = 720;
        c.height = 480;
        const ctx = c.getContext('2d');
        const scale = 480 / source.height;
        ctx.drawImage(source, (720 - source.width * scale) * 0.5, 0, source.width * scale, 480);
        return c.toDataURL('image/webp', 0.9);
      }, snapshot.toString('base64'));
      writeFileSync('public/art/preview-' + i + '.webp', Buffer.from(img.split(',')[1], 'base64'));
    }
  }
} finally {
  await browser.close();
}
