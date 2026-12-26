// Run while the local comparison server is up to regenerate the fallback.
import { chromium } from 'playwright';
import sharp from 'sharp';
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  const page = await browser.newPage();
  await page.goto('http://127.0.0.1:4387/gate');
  const uri = await page.evaluate(async () => {
    const { still } = await import('/field.mjs');
    const canvas = document.createElement('canvas');
    canvas.width = 880;
    canvas.height = 500;
    still(canvas);
    return canvas.toDataURL();
  });
  await sharp(Buffer.from(uri.split(',')[1], 'base64'))
    .webp({ quality: 76 })
    .toFile(new URL('./field.webp', import.meta.url).pathname);
  const ball = await page.evaluate(async () => {
    const { projectOrb } = await import('/orb.mjs');
    const canvas = document.createElement('canvas');
    canvas.width = 960;
    canvas.height = 576;
    const paint = projectOrb(canvas.getContext('2d'));
    paint({ angle: 0, open: 0, mode: 0, pressure: 0, mouseX: 0, mouseY: 0 });
    return canvas.toDataURL();
  });
  await sharp(Buffer.from(ball.split(',')[1], 'base64'))
    .resize(800)
    .webp({ quality: 86, alphaQuality: 63 })
    .toFile(new URL('./orb.webp', import.meta.url).pathname);
} finally {
  await browser.close();
}
