// Encode the original hand illustration for two viewport sizes and draw the sphere fallback.
import sharp from 'sharp';
import { chromium } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';

for (const width of [960, 1536]) {
  const name = width === 960 ? 'hand-small' : 'hand';
  await sharp('studies/hand.png')
    .resize(width)
    .webp({ quality: 91, effort: 6 })
    .toFile('public/art/' + name + '.webp');
}

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  const page = await browser.newPage();
  const code = stripTypeScriptTypes(readFileSync('src/scripts/surface.ts', 'utf8'));
  const image = await page.evaluate(async (code) => {
    const { surface } = await import('data:text/javascript,' + encodeURIComponent(code));
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 648;
    surface(canvas, 4000)(0, 0, 0);
    return canvas.toDataURL('image/webp', 0.82).split(',')[1];
  }, code);
  writeFileSync('public/art/boundary.webp', Buffer.from(image, 'base64'));
} finally {
  await browser.close();
}
