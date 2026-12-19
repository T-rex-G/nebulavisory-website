// Run against npm run review. Optionally pass phone or desktop for one take.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from '@playwright/test';

const layouts = {
  phone: { width: 390, height: 844 },
  tablet: { width: 768, height: 1024 },
  reduced: { width: 390, height: 844 },
  desktop: { width: 1440, height: 900 },
};
const selected = process.argv.slice(2);
for (const name of selected) assert.ok(Object.hasOwn(layouts, name), 'Unknown size ' + name);

function encode(input, label, elapsed) {
  const seconds = Number(
    execFileSync('ffprobe', [
      '-v',
      'error',
      '-show_entries',
      'format=duration',
      '-of',
      'csv=p=0',
      input,
    ]).toString(),
  );
  assert.ok(seconds > 0);
  // Keep one continuous take. Only trim the browser's initial load frames.
  const start = Math.max(0, seconds - elapsed).toFixed(3);
  const width = label === 'desktop' ? 864 : 390;
  execFileSync('ffmpeg', [
    '-y',
    '-hide_banner',
    '-loglevel',
    'error',
    '-ss',
    start,
    '-i',
    input,
    '-an',
    '-vf',
    'fps=15,scale=' + width + ':-2:flags=lanczos',
    '-c:v',
    'libwebp_anim',
    '-quality',
    '79',
    '-compression_level',
    '3',
    '-loop',
    '0',
    'docs/motion/company-' + label + '.webp',
  ]);
}

async function capture(browser, dir, label) {
  const viewport = layouts[label];
  const touch = label !== 'desktop';
  const context = await browser.newContext({
    viewport,
    isMobile: touch,
    hasTouch: touch,
    deviceScaleFactor: touch ? 2 : 1,
    reducedMotion: label === 'reduced' ? 'reduce' : 'no-preference',
    recordVideo: { dir, size: viewport },
  });
  const page = await context.newPage();
  const video = page.video();
  const cdp = await context.newCDPSession(page);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.setDefaultTimeout(8000);
  const response = await page.goto('http://127.0.0.1:4326/company/');
  assert.ok(response.ok());
  const boundary = page.locator('.boundary');
  const press = () => (touch ? boundary.tap() : boundary.click());
  await page.evaluate(async () => {
    await document.fonts.ready;
    const visible = [...document.images].filter(
      (image) => image.currentSrc && image.getBoundingClientRect().top < innerHeight,
    );
    await Promise.all(visible.map((image) => image.decode()));
    await new Promise(requestAnimationFrame);
  });
  await boundary.scrollIntoViewIfNeeded();
  assert.equal(await boundary.getAttribute('aria-pressed'), 'false');
  const start = performance.now();
  const waitUntil = (ms) => page.waitForTimeout(Math.max(0, start + ms - performance.now()));
  if (!touch) {
    const box = await boundary.boundingBox();
    assert.ok(box);
    // A short arc across the actual hit area, ending at the click position.
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      await waitUntil(1050 + 800 * t);
      await page.mouse.move(
        box.x + box.width * (0.22 + 0.28 * t),
        box.y + box.height * (0.5 - 0.19 * Math.sin(t * Math.PI)),
      );
    }
  }
  await waitUntil(2050);
  await press();
  await page.waitForTimeout(1550);
  assert.equal(await boundary.getAttribute('aria-pressed'), 'true');
  // The portrait tablet scene extends below the first screen. Keep the
  // standard opening in capture.mjs and show the complete hand in this detail.
  const clip = label === 'tablet'
    ? { x: 0, y: 0, width: viewport.width, height: await page.locator('.company').evaluate(
        el => Math.ceil(el.getBoundingClientRect().bottom + scrollY)), scale: 1 }
    : undefined;
  const { data } = await cdp.send('Page.captureScreenshot', {
    format: 'webp',
    quality: 92,
    captureBeyondViewport: !!clip,
    clip,
  });
  await page.waitForTimeout(2000);
  await press();
  await page.waitForTimeout(1650);
  assert.equal(await boundary.getAttribute('aria-pressed'), 'false');
  // Let the authored scroll timelines carry the artwork into the mission.
  await page.evaluate(async () => {
    const origin = scrollY;
    const end = document.getElementById('mission').getBoundingClientRect().top;
    const t0 = performance.now();
    await new Promise((resolve) => {
      function advance(now) {
        const p = Math.min(1, Math.max(0, (now - t0) / 2450));
        scrollTo({ top: origin + end * p * p * (3 - 2 * p), behavior: 'instant' });
        if (p === 1) resolve();
        else requestAnimationFrame(advance);
      }
      requestAnimationFrame(advance);
    });
  });
  await page.waitForTimeout(1050);
  const elapsed = (performance.now() - start) / 1000;
  await context.close();
  assert.deepEqual(errors, []);
  if (label !== 'tablet') encode(await video.path(), label, elapsed);
  if (label !== 'reduced')
    writeFileSync('docs/previews/' + label + '-company-open.webp', Buffer.from(data, 'base64'));
  console.log('Captured Company', label, elapsed.toFixed(2) + ' s');
}

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const scratch = mkdtempSync(join(tmpdir(), 'nv-company-'));
try {
  mkdirSync('docs/previews', { recursive: true });
  mkdirSync('docs/motion', { recursive: true });
  for (const name of selected.length ? selected : Object.keys(layouts)) {
    await capture(browser, scratch, name);
  }
} finally {
  await browser.close();
  rmSync(scratch, { recursive: true, force: true });
}
