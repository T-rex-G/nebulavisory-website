// Prepare both point-cloud resolutions and the non-interactive sphere fallback.
import { chromium } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  const page = await browser.newPage();
  const encoded = readFileSync('src/scripts/gesture.bin').toString('base64');
  const source = stripTypeScriptTypes(
    readFileSync('src/scripts/palm.ts', 'utf8').replace(
      /^import mesh .*$/m,
      "const mesh='data:application/octet-stream;base64," + encoded + "';",
    ),
  );
  for (const width of [1350, 696]) {
    const data = await page.evaluate(
      async ({ source, width }) => {
        const { palm } = await import('data:text/javascript,' + encodeURIComponent(source));
        const canvas = document.createElement('canvas');
        palm(canvas, width)(0);
        return canvas.toDataURL('image/webp', 0.76).split(',')[1];
      },
      { source, width },
    );
    writeFileSync(
      'public/art/hand' + (width === 696 ? '-small' : '') + '.webp',
      Buffer.from(data, 'base64'),
    );
  }
  const code = stripTypeScriptTypes(readFileSync('src/scripts/surface.ts', 'utf8'));
  const image = await page.evaluate(async (code) => {
    const { surface } = await import('data:text/javascript,' + encodeURIComponent(code));
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 348;
    surface(canvas, 3800)(0, 0, 0);
    return canvas.toDataURL('image/webp', 0.74).split(',')[1];
  }, code);
  writeFileSync('public/art/boundary.webp', Buffer.from(image, 'base64'));
} finally {
  await browser.close();
}
