// Run against npm run review. Optional arguments select individual takes, e.g.
// node scripts/capture-company.mjs phone reduced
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

// The driver only changes scroll position. The site owns the scroll effects.
export async function travel(destination, align, duration) {
  await destination.evaluate(
    async (node, { align, duration }) => {
      const box = node.getBoundingClientRect();
      const from = scrollY;
      const max = document.documentElement.scrollHeight - innerHeight;
      const target = Math.min(
        max,
        Math.max(0, from + box.top + (align ? box.height / 2 - innerHeight * align : 0)),
      );
      await new Promise((resolve) => {
        const start = performance.now();
        function frame(now) {
          const t = duration ? Math.max(0, Math.min(1, (now - start) / duration)) : 1;
          const eased = t * t * (3 - 2 * t);
          scrollTo({ top: from + (target - from) * eased, behavior: 'instant' });
          if (t < 1) requestAnimationFrame(frame);
          else resolve();
        }
        requestAnimationFrame(frame);
      });
    },
    { align, duration },
  );
}

// The phone path uses Chromium's input pipeline, including touch-action and
// pointer capture. Never dispatch synthetic pointer events to the page.
async function drag(page, cdp, boundary, touch) {
  const box = await boundary.boundingBox();
  assert.ok(box && box.width > 100);
  const scroll = await page.evaluate(() => scrollY);
  const span = Math.min(box.width * 0.72, 105);
  const point = (t) => ({
    x: box.x + box.width / 2 + (t - 0.5) * span,
    y: box.y + box.height / 2 - Math.sin(t * Math.PI) * span * 0.085,
  });
  const finger = (type, t) =>
    cdp.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: type === 'touchEnd' ? [] : [{ ...point(t), id: 1, radiusX: 4, radiusY: 4 }],
    });
  const move = (t) => page.mouse.move(point(t).x, point(t).y);
  if (touch) await finger('touchStart', 0);
  else {
    await move(0);
    await page.waitForTimeout(180);
    await page.mouse.down();
  }
  const start = performance.now();
  for (let i = 1; i <= 30; i++) {
    const t = i / 30;
    await page.waitForTimeout(Math.max(0, start + 850 * t - performance.now()));
    const position = t * (0.35 + 0.65 * t);
    if (touch) await finger('touchMove', position);
    else await move(position);
  }
  if (touch) await finger('touchEnd', 1);
  else await page.mouse.up();
  assert.equal(await page.evaluate(() => scrollY), scroll);
  assert.equal(await boundary.getAttribute('aria-pressed'), 'false', 'Drag must not activate tap');
}

export async function exploreCompany(page, touch, detailed = false, reduced = false) {
  const cdp = await page.context().newCDPSession(page);
  const boundary = page.locator('.boundary');
  const toggle = page.locator('.toggle-core');
  const layers = page.locator('.layers button');
  const pause = (ms) => page.waitForTimeout(ms);
  const activate = (el) => (touch ? el.tap() : el.click());
  const opened = async (expected) => {
    await page.locator('.boundary[aria-pressed="' + expected + '"]').waitFor({ state: 'visible' });
  };
  await opened(false);
  // Keep the art and its labels together in the narrow viewport.
  if (touch) await travel(page.locator('.exhibit'), 0.51, reduced ? 0 : 850);
  await pause(430);
  await drag(page, cdp, boundary, touch);
  await pause(reduced ? 520 : 1100);
  await activate(boundary);
  await opened(true);
  await layers.first().waitFor({ state: 'visible' });
  assert.equal(await layers.count(), 4);
  await pause(reduced ? 800 : 1550);
  for (const index of [1, 2, 3]) {
    const layer = layers.nth(index);
    if (index === 2) {
      // Pick Verification directly on the illustration, alongside the named controls.
      const box = await boundary.boundingBox();
      assert.ok(box);
      const x = box.x + box.width * 0.57;
      const y = box.y + box.height * 0.612;
      if (touch) await page.touchscreen.tap(x, y);
      else await page.mouse.click(x, y);
    } else if (touch) await layer.tap();
    else await layer.press('Enter');
    assert.equal(await layer.getAttribute('aria-pressed'), 'true');
    await pause(detailed ? 1650 : 1220);
  }
  await activate(toggle);
  await opened(false);
  await pause(reduced ? 700 : 1150);
  if (detailed && !reduced) {
    await activate(toggle);
    await opened(true);
    await pause(1250);
    await activate(page.locator('.reset-core'));
    await opened(false);
    await pause(1150);
  }
  await travel(page.locator('#mission'), 0, reduced ? 0 : 2150);
  await pause(1300);
  await cdp.detach();
}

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
  const start = Math.max(0, seconds - elapsed).toFixed(3);
  if (label === 'phone') {
    execFileSync('ffmpeg', [
      '-y',
      '-loglevel',
      'error',
      '-ss',
      start,
      '-i',
      input,
      '-an',
      '-c:v',
      'libx264',
      '-threads',
      '2',
      '-crf',
      '20',
      '-pix_fmt',
      'yuv420p',
      '-movflags',
      '+faststart',
      'docs/motion/company-phone.mp4',
    ]);
  }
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
    'fps=16,scale=' + width + ':-2:flags=lanczos',
    '-c:v',
    'libwebp_anim',
    '-quality',
    '80',
    '-compression_level',
    '3',
    '-loop',
    '0',
    'docs/motion/company-' + label + '.webp',
  ]);
}

async function capture(browser, dir, label, stills) {
  const viewport = layouts[label];
  const touch = label !== 'desktop';
  const reduced = label === 'reduced';
  const context = await browser.newContext({
    viewport,
    isMobile: touch,
    hasTouch: touch,
    deviceScaleFactor: touch ? 2 : 1,
    reducedMotion: reduced || stills ? 'reduce' : 'no-preference',
    recordVideo: stills ? undefined : { dir, size: viewport },
  });
  const page = await context.newPage();
  const video = page.video();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.setDefaultTimeout(8000);
  const response = await page.goto('http://127.0.0.1:4326/company/');
  assert.ok(response.ok());
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      [...document.images]
        .filter((img) => img.currentSrc && img.getClientRects().length)
        .map((img) => img.decode()),
    );
    await new Promise(requestAnimationFrame);
  });
  const snapshot = async (state) => {
    if (reduced) return;
    // Full-height CDP captures use the document origin. A fixed skip link
    // above a scrolled viewport would otherwise appear over earlier content.
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await page.waitForTimeout(120);
    assert.equal(await page.evaluate(() => scrollY), 0);
    const height = await page
      .locator('.company')
      .evaluate((el) => Math.ceil(el.getBoundingClientRect().bottom + scrollY));
    const clip = { x: 0, y: 0, width: viewport.width, height, scale: 1 };
    const cdp = await page.context().newCDPSession(page);
    const { data } = await cdp.send('Page.captureScreenshot', {
      format: 'webp',
      quality: 93,
      captureBeyondViewport: true,
      clip,
    });
    await cdp.detach();
    writeFileSync(
      'docs/previews/' + label + '-company-' + state + '.webp',
      Buffer.from(data, 'base64'),
    );
  };
  const start = performance.now();
  if (stills) {
    const activate = (el) => (touch ? el.tap() : el.click());
    await activate(page.locator('.boundary'));
    await page.locator('#core-key').waitFor();
    await snapshot('open');
    const layer = page.locator('.layers button').nth(2);
    await activate(layer);
    assert.equal(await layer.getAttribute('aria-pressed'), 'true');
    await snapshot('layer');
  } else {
    await page.waitForTimeout(1350);
    await exploreCompany(page, touch, true, reduced);
  }
  const elapsed = (performance.now() - start) / 1000;
  await context.close();
  assert.deepEqual(errors, []);
  if (video) encode(await video.path(), label, elapsed);
  console.log('Captured Company', label, elapsed.toFixed(2) + ' s');
}

if (import.meta.main) {
  const stillsOnly = process.argv.includes('stills');
  const selected = process.argv.slice(2).filter((x) => x !== 'stills');
  for (const name of selected) assert.ok(Object.hasOwn(layouts, name), 'Unknown size ' + name);
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  const scratch = mkdtempSync(join(tmpdir(), 'nv-company-'));
  try {
    mkdirSync('docs/previews', { recursive: true });
    mkdirSync('docs/motion', { recursive: true });
    for (const name of selected.length ? selected : Object.keys(layouts)) {
      if (!stillsOnly && name !== 'tablet') await capture(browser, scratch, name, false);
      if (name !== 'reduced') await capture(browser, scratch, name, true);
    }
  } finally {
    await browser.close();
    rmSync(scratch, { recursive: true, force: true });
  }
}
