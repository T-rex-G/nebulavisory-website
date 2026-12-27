// Static, reduced-motion and no-script figures share the exact same camera and materials.
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';
import sharp from 'sharp';
import { stripTypeScriptTypes } from 'node:module';
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ['--enable-unsafe-swiftshader'],
});
try {
  const page = await browser.newPage();
  const code = stripTypeScriptTypes(readFileSync('src/scripts/geometry.ts', 'utf8'));
  for (let i = 0; i < 4; i++) {
    const data = await page.evaluate(
      async ({ code, i }) => {
        const { field } = await import('data:text/javascript,' + encodeURIComponent(code));
        const canvas = document.createElement('canvas');
        const drawing = field(canvas, 2160);
        drawing.render(i, 0.5);
        if (canvas.dataset.renderer !== 'webgl2') throw new Error('WebGL 2 required');
        const result = canvas.toDataURL().split(',')[1];
        drawing.dispose();
        return result;
      },
      { code, i },
    );
    for (const width of [1440, 744]) {
      await sharp(Buffer.from(data, 'base64'))
        .flatten({ background: '#060606' })
        .resize(width)
        .webp({ quality: 88, smartSubsample: true })
        .toFile('public/art/study-' + i + (width === 744 ? '-small' : '') + '.webp');
    }
  }
} finally {
  await browser.close();
}
