// Run against npm run review. Optional filters in any order, e.g.
// node scripts/capture.mjs phone stills research
// node scripts/capture.mjs desktop motion
import { chromium } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';

const origin = 'http://127.0.0.1:4326';
const layouts = [
  ['phone', 390, 844],
  ['tablet', 768, 1024],
  ['desktop', 1440, 900],
];
const routes = [
  'home',
  'technology',
  'research',
  'company',
  'trust',
  'contact',
  'early-access',
  '404',
];
const pathFor = (route) =>
  route === 'home' ? '/' : route === '404' ? '/404.html' : '/' + route + '/';
const args = process.argv.slice(2);
const selected = (group) => {
  const match = group.filter((value) => args.includes(value));
  return match.length ? match : group;
};
const sizes = layouts.map(([size]) => size);
for (const arg of args)
  assert.ok([...sizes, 'stills', 'motion', ...routes].includes(arg), 'Unknown filter ' + arg);

const scratch = mkdtempSync(join(tmpdir(), 'nv-capture-'));
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const errors = [];
const press = (element, touch) => (touch ? element.tap() : element.click());

async function ready(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      [...document.images]
        .filter(
          (img) =>
            img.currentSrc &&
            img.getClientRects().length &&
            img.getBoundingClientRect().top < innerHeight,
        )
        .map((img) => img.decode()),
    );
    await new Promise(requestAnimationFrame);
  });
}

// The driver changes only native scroll position. All geometry and transitions
// come from the running website, including the sticky chapter illustration.
async function travel(destination, align, duration) {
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

async function activeState(page, route, touch, duration) {
  const technology = route === 'technology';
  const node = technology
    ? page.locator('.switches').first()
    : page.locator('details.topic').nth(1);
  const target = technology ? node.locator('button').nth(1) : node.locator('summary').first();
  await travel(target, technology ? (touch ? 0.45 : 0.71) : 0.32, duration);
  await page.waitForTimeout(duration ? 440 : 100);
  if (technology || !(await node.evaluate((el) => el.open))) await press(target, touch);
  if (!technology) {
    await page.waitForTimeout(350);
    assert.ok(await node.evaluate((el) => el.open));
    await travel(page.locator('#defense'), 0.5, duration ? 650 : 0);
  }
  await page.waitForTimeout(1200);
}

async function stills(label, options) {
  const page = await browser.newPage({ ...options, reducedMotion: 'no-preference' });
  page.setDefaultTimeout(6000);
  page.on('pageerror', (err) => {
    console.error(label, page.url(), err.message);
    errors.push(err);
  });
  const cdp = await page.context().newCDPSession(page);
  const touch = options.hasTouch;
  // Capture the compositor surface directly in WebP. Keep the actual viewport
  // and its svh units intact even for a full-page clip.
  async function snap(name, fullPage = false) {
    // A CDP clip is page-relative. For scrolled views, omit it entirely so
    // the capture uses the current viewport, including its sticky elements.
    const h = fullPage ? await page.evaluate(() => document.documentElement.scrollHeight) : 0;
    const { data } = await cdp.send('Page.captureScreenshot', {
      format: 'webp',
      quality: 92,
      captureBeyondViewport: fullPage,
      clip: fullPage
        ? {
            x: 0,
            y: 0,
            width: options.viewport.width,
            height: h,
            scale: Math.min(1, 16000 / (h * options.deviceScaleFactor)),
          }
        : undefined,
    });
    writeFileSync('docs/previews/' + label + '-' + name + '.webp', Buffer.from(data, 'base64'));
  }

  for (const route of selected(routes)) {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    const response = await page.goto(origin + pathFor(route));
    assert.ok(response.ok() || (route === '404' && response.status() === 404));
    await ready(page);
    await page.waitForTimeout(1250);
    await snap(route);
    if (route === 'home') {
      const menu = page.locator('.bar .menu > summary');
      if (await menu.isVisible()) {
        await press(menu, touch);
        await page.waitForTimeout(620);
        await snap('menu');
        await press(menu, touch);
        await page.waitForTimeout(400);
      } else {
        const link = page.locator('.bar a[href="/research/"]:visible').first();
        await page.keyboard.press('Tab');
        await link.focus();
        await page.waitForTimeout(300);
        await snap('menu');
      }
      if (label !== 'tablet') {
        await press(page.locator('.focus-control'), touch);
        await page.waitForTimeout(2100);
        await snap('focused');
        await travel(page.locator('#story #defense'), touch ? 0.7 : 0.5, 0);
        await page.waitForTimeout(360);
        await snap('defense');
      }
    }
    if (route === 'technology') {
      await travel(
        page.locator('.atlas'),
        label === 'desktop' ? 0.44 : label === 'tablet' ? 0.48 : 0.49,
        0,
      );
      await press(page.locator('.pins button').nth(3), touch);
      await page.waitForTimeout(1300);
      await snap('map');
    }
    if (label !== 'tablet' && ['technology', 'research'].includes(route)) {
      await activeState(page, route, touch, 0);
      await snap(route + '-active');
    }

    // Use a fresh, motion-free document so each home diagram is inline and
    // route defaults are independent of the interactions recorded above.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(origin + pathFor(route));
    await ready(page);
    if (route === 'research') {
      // Let a reader inspect all four illustrations without executing the site.
      const closed = page.locator('details.topic:not([open]) > summary');
      const count = await closed.count();
      for (let i = 0; i < count; i++) await press(closed.first(), touch);
      assert.equal(await closed.count(), 0);
    }
    await page.evaluate(async () => {
      for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * 0.8) {
        scrollTo({ top: y, behavior: 'instant' });
        await new Promise(requestAnimationFrame);
        await new Promise(requestAnimationFrame);
      }
      scrollTo({ top: 0, behavior: 'instant' });
      await Promise.all(
        [...document.images]
          .filter((img) => img.currentSrc && img.getClientRects().length)
          .map((img) => img.decode()),
      );
    });
    await page.waitForTimeout(260);
    await snap(route + '-full', true);
    console.log('Captured', label, route);
  }
  await page.close();
}

function exportTour(input, label, elapsed, mapStart, mapEnd) {
  const stem = 'docs/motion/' + label;
  const seconds = Number(
    execFileSync(
      'ffprobe',
      ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', input],
      { encoding: 'utf8' },
    ).trim(),
  );
  assert.ok(seconds > 0);
  // Trim the leading blank frame using the end of this continuous recording.
  const start = Math.max(0, seconds - elapsed).toFixed(3);
  const encode = (...opts) =>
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
      ...opts,
    ]);
  encode(
    '-c:v',
    'libx264',
    '-threads',
    '2',
    '-pix_fmt',
    'yuv420p',
    '-crf',
    '21',
    '-preset',
    'faster',
    '-movflags',
    '+faststart',
    stem + '.mp4',
  );
  // GitHub's raw server can offer MP4 as a download. WebP plays inline.
  encode(
    '-vf',
    'fps=9,scale=' + (label === 'phone' ? 360 : 720) + ':-2:flags=lanczos',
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
  if (label === 'phone') {
    encode(
      '-t',
      '5.45',
      '-vf',
      'fps=15,scale=376:-2:flags=lanczos',
      '-c:v',
      'libwebp_anim',
      '-quality',
      '80',
      '-compression_level',
      '3',
      '-loop',
      '0',
      'docs/motion/iris.webp',
    );
    encode(
      '-ss',
      mapStart.toFixed(3),
      '-t',
      (mapEnd - mapStart).toFixed(3),
      '-vf',
      'fps=15,scale=390:-2:flags=lanczos',
      '-c:v',
      'libwebp_anim',
      '-quality',
      '82',
      '-compression_level',
      '3',
      '-loop',
      '0',
      'docs/motion/map.webp',
    );
  }
  console.log('Captured tour', label, elapsed.toFixed(2) + ' s');
}

async function tour(label, options) {
  const touch = options.hasTouch;
  const ctx = await browser.newContext({
    ...options,
    reducedMotion: 'no-preference',
    recordVideo: { dir: scratch, size: options.viewport },
  });
  const page = await ctx.newPage();
  page.setDefaultTimeout(6000);
  page.on('pageerror', (err) => {
    console.error(label, page.url(), err.message);
    errors.push(err);
  });
  const video = page.video();
  const beat = (ms) => page.waitForTimeout(ms);
  const go = async (route, back) => {
    await travel(page.locator('body'), 0, back);
    await beat(320);
    const menu = page.locator('.bar .menu > summary');
    if (await menu.isVisible()) {
      await press(menu, touch);
      await beat(740);
    }
    const path = pathFor(route);
    const link = page.locator('.bar a[href="' + path + '"]:visible').first();
    if (!touch) {
      await link.hover();
      await beat(270);
    }
    await press(link, touch);
    await page.waitForURL(origin + path);
    await ready(page);
    await beat(1350);
  };

  await page.goto(origin + '/');
  await ready(page);
  await beat(160);
  const start = performance.now();
  await beat(1180);
  const optic = page.locator('.focus-control');
  await press(optic, touch);
  await beat(2420);
  assert.equal(await optic.getAttribute('aria-pressed'), 'true');
  await press(optic, touch);
  await beat(1900);
  await travel(page.locator('#research'), 0, 1900);
  await beat(700);
  const chapters = await page.locator('#story .chapter').all();
  assert.equal(chapters.length, 4);
  for (const chapter of chapters) {
    await travel(chapter, touch ? 0.7 : 0.5, 1490);
    await beat(850);
  }
  await go('technology', 1760);
  await travel(page.locator('.atlas'), touch ? 0.49 : 0.44, 950);
  const mapStart = (performance.now() - start) / 1000;
  await beat(760);
  for (const index of [1, 3, 4]) {
    await press(page.locator('.pins button').nth(index), touch);
    await beat(1510);
  }
  const mapEnd = (performance.now() - start) / 1000;
  await activeState(page, 'technology', touch, 960);
  await go('research', 950);
  await activeState(page, 'research', touch, 1220);
  await go('early-access', 1040);
  await beat(650);
  await travel(page.locator('footer'), 0, 1480);
  await beat(1020);
  const elapsed = (performance.now() - start) / 1000;
  await ctx.close();
  exportTour(await video.path(), label, elapsed, mapStart, mapEnd);
}

try {
  mkdirSync('docs/previews', { recursive: true });
  mkdirSync('docs/motion', { recursive: true });
  const tasks = selected(['stills', 'motion']);
  for (const [label, width, height] of layouts) {
    if (!selected(sizes).includes(label)) continue;
    const touch = label !== 'desktop';
    const options = {
      viewport: { width, height },
      isMobile: touch,
      hasTouch: touch,
      deviceScaleFactor: touch ? 2 : 1,
    };
    if (tasks.includes('stills')) await stills(label, options);
    if (
      tasks.includes('motion') &&
      label !== 'tablet' &&
      !routes.some((route) => args.includes(route))
    )
      await tour(label, options);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  rmSync(scratch, { recursive: true, force: true });
}
