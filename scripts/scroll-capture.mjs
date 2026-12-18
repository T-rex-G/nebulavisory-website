// Record actual scrolling from npm run review.
// Usage: CHROMIUM_PATH=/path/to/chromium node scripts/scroll-capture.mjs [phone|desktop]
// FFmpeg must be on PATH and include libx264 and libwebp_anim.
import { chromium } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';

const url = process.env.PREVIEW_URL || 'http://127.0.0.1:4326/';
const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';
const scratch = mkdtempSync(join(tmpdir(), 'nv-scroll-capture-'));
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const layouts = [
  ['phone', 390, 844],
  ['desktop', 1440, 900],
];
const encode = (...args) =>
  execFileSync(ffmpeg, ['-y', '-hide_banner', '-loglevel', 'error', ...args]);

try {
  for (const [label, width, height] of layouts) {
    if (process.argv[2] && label !== process.argv[2]) continue;
    const touch = label === 'phone';
    const viewport = { width, height };
    const context = await browser.newContext({
      viewport,
      isMobile: touch,
      hasTouch: touch,
      deviceScaleFactor: touch ? 2 : 1,
      recordVideo: { dir: scratch, size: viewport },
      reducedMotion: 'no-preference',
    });
    const page = await context.newPage();
    const video = page.video();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));

    await page.goto(url, { waitUntil: 'load' });
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map((image) => image.decode()));
    });
    await page.waitForTimeout(1800);

    // Smooth programmatic scrolling exercises the same ScrollTrigger and Lenis
    // path as a reader, while the recorded video shows the complete journey.
    const fractions = [0, 0.1, 0.22, 0.34, 0.46, 0.58, 0.7, 0.82, 0.92, 1];
    for (const fraction of fractions) {
      await page.evaluate((value) => {
        const maximum = document.documentElement.scrollHeight - innerHeight;
        window.scrollTo({ top: maximum * value, behavior: 'smooth' });
      }, fraction);
      await page.waitForTimeout(label === 'desktop' ? 700 : 550);
    }
    await page.evaluate(() =>
      window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' }),
    );
    await page.waitForTimeout(1400);

    const position = await page.evaluate(() => ({
      y: scrollY,
      maximum: document.documentElement.scrollHeight - innerHeight,
    }));
    if (position.y < position.maximum - 2) {
      // A final native jump handles a browser that interrupts a smooth scroll.
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await page.waitForTimeout(500);
    }
    const finalPosition = await page.evaluate(() => ({
      y: scrollY,
      maximum: document.documentElement.scrollHeight - innerHeight,
    }));
    assert.ok(
      finalPosition.y >= finalPosition.maximum - 2,
      `${label} did not reach the bottom: ${JSON.stringify(finalPosition)}`,
    );
    assert.deepEqual(errors, [], `${label} reported page errors`);

    await context.close();
    const recorded = await video.path();
    const stem = 'docs/motion/' + label + '-scroll';
    encode(
      '-ss',
      '0.16',
      '-i',
      recorded,
      '-an',
      '-c:v',
      'libx264',
      '-threads',
      '2',
      '-pix_fmt',
      'yuv420p',
      '-crf',
      '17',
      '-preset',
      'veryfast',
      '-movflags',
      '+faststart',
      stem + '.mp4',
    );
    encode(
      '-i',
      stem + '.mp4',
      '-an',
      '-vf',
      'fps=12,scale=' + (touch ? 360 : 864) + ':-2:flags=lanczos',
      '-c:v',
      'libwebp_anim',
      '-quality',
      '73',
      '-compression_level',
      '3',
      '-loop',
      '0',
      stem + '.webp',
    );
    console.log(
      `Captured ${label} scroll: y=${finalPosition.y}/${finalPosition.maximum}; errors=${errors.length}`,
    );
  }
} finally {
  await browser.close();
  rmSync(scratch, { recursive: true, force: true });
}
