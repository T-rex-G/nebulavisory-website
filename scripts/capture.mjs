// Record the actual site from npm run review. Requires Playwright's video
// support plus FFmpeg with libx264 and libwebp_anim.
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

try {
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
      await Promise.all([...document.images].map((img) => img.decode()));
    });
    const base = 'docs/previews/' + label;
    await still.screenshot({ path: base + '.png', caret: 'initial' });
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
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    await beat(1650);
    await press('.focus-control');
    await beat(1700);
    assert.equal(await page.getAttribute('.focus-control', 'aria-pressed'), 'true');
    await page.screenshot({ path: base + '-focused.png', caret: 'initial' });
    await beat(520);
    await press('.focus-control');
    await beat(1600);
    await press('#motion');
    assert.equal(await page.getAttribute('#motion', 'aria-label'), 'Play motion');
    await beat(550);
    await press('#motion');
    await beat(730);
    await press('.tools a');
    await beat(1550);
    if (touch) {
      await page.evaluate(() => window.scrollBy({ top: 139, behavior: 'smooth' }));
      await beat(600);
    }
    await press('details:nth-of-type(2) summary');
    await beat(1460);
    await press('details:nth-of-type(3) summary');
    await beat(1470);
    await page.evaluate(() =>
      window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }),
    );
    await beat(1480);
    await press('#access .join');
    await beat(700);
    await page.selectOption('#sample', 'demo');
    await beat(450);
    await page.check('#optin');
    await beat(500);
    await press('#join');
    await beat(1550);
    await press('#action');
    await beat(1100);
    assert.equal(await page.textContent('#state'), 'Subscription confirmed');
    await press('#signup .close');
    await beat(420);
    await press('footer [aria-label="Back to top"]');
    await beat(1700);
    await ctx.close();
    const stem = 'docs/motion/' + label;
    encode(
      '-ss',
      '0.16',
      '-i',
      await video.path(),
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
    console.log('Captured', label);
  }
} finally {
  await browser.close();
  rmSync(scratch, { recursive: true, force: true });
}
