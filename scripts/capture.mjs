// Record the actual site from npm run review. Requires Playwright's video
// support plus FFmpeg with ffprobe, libx264 and libwebp_anim.
import { chromium } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';

const url = 'http://127.0.0.1:4326/';
const scratch = mkdtempSync(join(tmpdir(), 'nv-capture-'));
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const layouts = [
  ['phone', 390, 844],
  ['tablet', 768, 1024],
  ['desktop', 1440, 900],
];
const encode = (...args) =>
  execFileSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', ...args]);

// Drive only the document's native scroll position. All resulting motion and
// visual state changes belong to the site, including the sticky illustration.
function travel(destination, align = 0, duration = 2200) {
  return destination.evaluate(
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
          const t = Math.max(0, Math.min(1, (now - start) / duration));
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

// Align scene marks to the source video's end so navigation, browser startup
// and initial asset decoding do not push blank frames into the edited clips.
function exportScenes(input, label, marks) {
  const phone = label === 'phone';
  const stem = 'docs/motion/' + label;
  const seconds = Number(
    execFileSync(
      'ffprobe',
      ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', input],
      { encoding: 'utf8' },
    ).trim(),
  );
  const origin =
    Number.isFinite(seconds) && seconds > 0 ? marks.end - seconds * 1000 : marks.navigation;
  const seek = (at) => Math.max(0, (at - origin) / 1000).toFixed(3);
  const length = (from, to) => ((to - from) / 1000).toFixed(3);
  const segment = (from, to) => ['-ss', seek(from), '-i', input, '-t', length(from, to), '-an'];
  const mp4 = (suffix, from, to) =>
    encode(
      ...segment(from, to),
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
      stem + suffix + '.mp4',
    );
  mp4('', marks.opening, marks.end);
  mp4('-research', marks.research, marks.researchEnd);
  if (phone) mp4('-waitlist', marks.invite, marks.closed);
  encode(
    ...segment(marks.opening, marks.research),
    '-vf',
    'fps=12,scale=' + (phone ? 360 : 864) + ':-2:flags=lanczos',
    '-c:v',
    'libwebp_anim',
    '-quality',
    '77',
    '-compression_level',
    '3',
    '-loop',
    '0',
    stem + '.webp',
  );
  // On mobile GitHub may serve MP4 as an attachment. Keep an inline alternative.
  if (phone) {
    encode(
      ...segment(marks.opening, marks.end),
      '-vf',
      'fps=10,scale=360:-2:flags=lanczos',
      '-c:v',
      'libwebp_anim',
      '-quality',
      '73',
      '-compression_level',
      '3',
      '-loop',
      '0',
      stem + '-tour.webp',
    );
  }
  console.log('Captured', label, {
    full: length(marks.opening, marks.end),
    focus: length(marks.opening, marks.research),
    research: length(marks.research, marks.researchEnd),
    ...(phone && { waitlist: length(marks.invite, marks.closed) }),
  });
}

try {
  if (!process.argv[2] || process.argv[2] === 'phone') {
    for (const [width, height] of [
      [568, 320],
      [667, 375],
      [844, 390],
    ]) {
      const page = await browser.newPage({
        viewport: { width, height },
        isMobile: true,
        hasTouch: true,
        reducedMotion: 'reduce',
      });
      await page.goto(url);
      await page.evaluate(async () => {
        await document.fonts.ready;
        await document.querySelector('.fibers').decode();
      });
      const box = await page.locator('#overview .join').boundingBox();
      assert.ok(box.y + box.height <= height);
      await page.screenshot({
        path: 'docs/previews/landscape-' + width + '.png',
        caret: 'initial',
      });
      await page.close();
    }
  }
  for (const [label, width, height] of layouts) {
    if (process.argv[2] && label !== process.argv[2]) continue;
    const touch = label !== 'desktop';
    const viewport = { width, height };
    const options = {
      viewport,
      isMobile: touch,
      hasTouch: touch,
      deviceScaleFactor: touch ? 2 : 1,
    };
    const still = await browser.newPage({ ...options, reducedMotion: 'reduce' });
    await still.goto(url);
    await still.evaluate(async () => {
      await document.fonts.ready;
      await document.querySelector('.fibers').decode();
    });
    const base = 'docs/previews/' + label;
    await still.screenshot({ path: base + '.png', caret: 'initial' });
    // Give lazy illustrations a chance to initialize in the static layout.
    for (const chapter of await still.locator('#story .chapter').all()) {
      await chapter.scrollIntoViewIfNeeded();
      await still.waitForTimeout(140);
    }
    await still.evaluate(async () => {
      scrollTo({ top: 0, behavior: 'instant' });
      await Promise.all(
        [...document.images]
          .filter((img) => img.currentSrc && img.getClientRects().length)
          .map((img) => img.decode()),
      );
    });
    await still.waitForTimeout(200);
    await still.screenshot({ path: base + '-full.png', fullPage: true, caret: 'initial' });
    if (label === 'phone') {
      await still.click('#overview .join');
      await still.selectOption('#sample', 'demo');
      const recordState = (name) =>
        still.screenshot({ path: 'docs/previews/' + name + '.png', caret: 'initial' });
      await recordState('waitlist');
      await still.check('#optin');
      await still.click('#join');
      await still.getByText('Confirmation pending').waitFor();
      await recordState('pending');
      await still.click('#action');
      await recordState('confirmed');
      await still.click('#action');
      await recordState('unsubscribed');
      await still.click('#reset');
      await still.selectOption('#sample', 'invalid');
      await still.click('#join');
      await recordState('invalid');
      await still.selectOption('#sample', 'outage');
      await still.check('#optin');
      await still.click('#join');
      await still.getByText('Waitlist unavailable').waitFor();
      await recordState('unavailable');
    }
    await still.close();
    if (label === 'tablet') continue;
    const ctx = await browser.newContext({
      ...options,
      recordVideo: { dir: scratch, size: viewport },
      reducedMotion: 'no-preference',
    });
    const page = await ctx.newPage();
    const video = page.video();
    const beat = (ms) => page.waitForTimeout(ms);
    const press = (selector) => (touch ? page.tap(selector) : page.click(selector));
    page.on('pageerror', (err) => {
      throw err;
    });
    const marks = { navigation: performance.now() };
    await page.goto(url);
    await page.evaluate(async () => {
      await document.fonts.ready;
      await document.querySelector('.fibers').decode();
      await new Promise(requestAnimationFrame);
    });
    await beat(100);
    marks.opening = performance.now();
    await beat(1450);
    await press('.focus-control');
    await beat(2000);
    assert.equal(await page.getAttribute('.focus-control', 'aria-pressed'), 'true');
    await page.screenshot({ path: base + '-focused.png', caret: 'initial' });
    await beat(1050);
    await press('.focus-control');
    await beat(2110);
    assert.equal(await page.getAttribute('.focus-control', 'aria-pressed'), 'false');
    marks.research = performance.now();
    await beat(250);

    await travel(page.locator('#research'));
    await beat(1350);
    const chapters = await page.locator('#story .chapter').all();
    assert.equal(chapters.length, 4);
    for (const [index, chapter] of chapters.entries()) {
      await travel(chapter, touch ? 0.715 : 0.5);
      await beat(940);
      await page.screenshot({ path: base + '-0' + (index + 1) + '.png', caret: 'initial' });
      await beat(360);
    }
    marks.researchEnd = performance.now();
    await travel(page.locator('footer'));
    await beat(760);
    marks.invite = performance.now();
    await beat(630);
    await press('#access .join');
    await beat(750);
    await page.selectOption('#sample', 'demo');
    await beat(590);
    await press('#optin');
    assert.equal(await page.isChecked('#optin'), true);
    await beat(650);
    await press('#join');
    await beat(1880);
    await press('#action');
    await beat(1450);
    assert.equal(await page.textContent('#state'), 'Subscription confirmed');
    await press('#signup .close');
    await beat(660);
    marks.closed = performance.now();
    await press('footer [aria-label="Back to top"]');
    await beat(2050);
    marks.end = performance.now();
    await ctx.close();
    exportScenes(await video.path(), label, marks);
  }
} finally {
  await browser.close();
  rmSync(scratch, { recursive: true, force: true });
}
