// Reproduce the motion-free plates with the exact in-site renderer.
import { chromium } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  const page = await browser.newPage();
  const code = stripTypeScriptTypes(readFileSync('src/scripts/geometry.ts', 'utf8'));
  const images = await page.evaluate(async (code) => {
    const { field } = await import('data:text/javascript,' + encodeURIComponent(code));
    const plate = document.createElement('canvas');
    const view = field(plate, 1200);
    const composite = document.createElement('canvas');
    composite.width = 1200;
    composite.height = 1000;
    const ctx = composite.getContext('2d');
    const stills = [];
    for (let index = 0; index < 4; index++) {
      view.render(index);
      ctx.fillStyle = '#0b0b0b';
      ctx.fillRect(0, 0, 1200, 1000);
      ctx.drawImage(plate, 0, 0);
      stills.push(composite.toDataURL('image/webp', 0.88).split(',')[1]);
    }
    return stills;
  }, code);
  images.forEach((data, i) =>
    writeFileSync('public/art/study-' + i + '.webp', Buffer.from(data, 'base64')),
  );
} finally {
  await browser.close();
}
