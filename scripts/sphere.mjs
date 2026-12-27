// Encode the original hand illustration for two viewport sizes and draw the sphere fallback.
import sharp from 'sharp';
import { chromium } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';

for (const width of process.argv.includes('--sphere-only') ? [] : [960, 1536]) {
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
    canvas.width = 900;
    canvas.height = 540;
    surface(canvas, 1).draw(0, 0, 0, 0, 0, 0, 0, 1);
    // Bake out the alpha against black for the screen-blended still.
    const ctx = canvas.getContext('2d');
    ctx.globalCompositeOperation = 'destination-over';
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/webp', 0.87).split(',')[1];
  }, code);
  writeFileSync('public/art/boundary.webp', Buffer.from(image, 'base64'));
} finally {
  await browser.close();
}
