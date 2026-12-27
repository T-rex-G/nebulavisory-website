// Exercise the richer path even on a small Linux runner. Only the browser
// scheduler hint is overridden. This does not supply physical acceleration.
import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const dir = mkdtempSync(join(tmpdir(), 'scene-'));
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const viewport = { width: 1152, height: 800 };
const out = process.argv[2];
if (out) mkdirSync(out, { recursive: true });
try {
  const page = await browser.newPage({
    viewport,
    recordVideo: out ? { dir, size: viewport } : undefined,
  });
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setHardwareConcurrencyOverride', { hardwareConcurrency: 8 });
  const faults = [];
  let testingFallback = false;
  page.on('pageerror', (e) => faults.push(e.message));
  page.on('request', (r) => {
    if (!testingFallback && /study-\d/.test(r.url())) faults.push('Unneeded raster');
  });
  await page.goto('http://127.0.0.1:4326/');
  await page.evaluate(() => document.fonts.ready);
  const canvas = page.locator('.stage canvas');
  const frame = async (i) =>
    page.waitForSelector('.stage canvas[data-frame="' + i + '"][data-renderer="webgl2"]', {
      timeout: 5000,
    });
  await page
    .locator('#adversarial')
    .evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await frame(0);
  const video = page.video();
  const start = performance.now();
  await page.waitForTimeout(500);
  const seen = await page.evaluate(async () => {
    const scenes = [...document.querySelectorAll('.chapter')].map((c) => {
      const r = c.getBoundingClientRect();
      return scrollY + r.top + (r.height - innerHeight) / 2;
    });
    const visited = new Set();
    const t0 = performance.now();
    await new Promise((resolve) => {
      function tick(now) {
        const phase = Math.min(3, Math.max(0, (now - t0) / 3000));
        const local = phase % 1;
        const k = Math.floor(phase) + Math.min(1, Math.max(0, (local - 0.13) / 0.74));
        const i = Math.min(2, Math.floor(k));
        window.scrollTo({
          top: scenes[i] + (scenes[i + 1] - scenes[i]) * (k - i),
          behavior: 'instant',
        });
        visited.add(document.querySelector('.stage canvas').dataset.frame);
        if (k === 3) resolve();
        else requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
    return [...visited];
  });
  await frame(3);
  await page.waitForTimeout(700);
  const duration = (performance.now() - start) / 1000;
  assert.deepEqual(seen, ['0', '1', '2', '3']);
  assert.equal(faults.length, 0);
  const context = await canvas.evaluateHandle((el) =>
    el.getContext('webgl2').getExtension('WEBGL_lose_context'),
  );
  testingFallback = true;
  await context.evaluate((ext) => ext.loseContext());
  await page.waitForSelector('.static-story .s3', { state: 'visible' });
  assert.equal(await canvas.getAttribute('width'), '0');
  await context.evaluate((ext) => ext.restoreContext());
  await page.waitForSelector('.story-on');
  const outputs = new Set();
  for (const i of [3, 2, 1, 0]) {
    await page
      .locator('.chapter')
      .nth(i)
      .evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await frame(i);
    const shot = await canvas.evaluate((c) => c.toDataURL());
    assert.ok(shot.length > 10000);
    outputs.add(shot);
    if (out && i === 1) {
      const { data } = await cdp.send('Page.captureScreenshot', { format: 'webp', quality: 94 });
      writeFileSync(join(out, 'webgl.webp'), Buffer.from(data, 'base64'));
    }
  }
  assert.equal(outputs.size, 4);
  await page.evaluate(() =>
    window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true })),
  );
  assert.equal(await canvas.getAttribute('width'), '0');
  assert.equal(await canvas.getAttribute('data-renderer'), null);
  assert.deepEqual(faults, []);
  await page.close();
  if (out) {
    const elapsed = (performance.now() - start) / 1000;
    const path = await video.path();
    const origin = Number(
      execFileSync('ffprobe', [
        '-v',
        'error',
        '-show_entries',
        'format=duration',
        '-of',
        'csv=p=0',
        path,
      ]),
    );
    // Metadata and the first load vary by machine. Keep a short lead for the first frame.
    console.log('Take', duration, 's from first chapter. Raw recording', origin, 's.');
    execFileSync('ffmpeg', [
      '-v',
      'error',
      '-y',
      '-ss',
      String(Math.max(0, origin - elapsed + 0.14)),
      '-i',
      path,
      '-t',
      String(duration - 0.4),
      '-an',
      '-c:v',
      'libx264',
      '-crf',
      '22',
      '-preset',
      'veryfast',
      '-pix_fmt',
      'yuv420p',
      '-movflags',
      '+faststart',
      join(out, 'field.mp4'),
    ]);
  }
  console.log(
    'WebGL 2 forward, genuine loss, static fallback, restored reverse and page release passed',
  );
} finally {
  await browser.close();
  rmSync(dir, { recursive: true, force: true });
}
