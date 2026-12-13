// Run against the local review server. The movies are real-time Chromium captures.
// Requires ffmpeg with libx264 and libwebp_anim. Temporary raw video stays outside the project.
import { chromium } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const scratch = mkdtempSync(join(tmpdir(), 'nv-motion-'));
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const base = 'http://127.0.0.1:4326/';
const target = process.argv[2];
try {
  for (const mobile of [true, false]) {
    const viewport = mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 };
    const label = mobile ? 'phone' : 'desktop';
    const options = {
      viewport,
      hasTouch: mobile,
      isMobile: mobile,
      deviceScaleFactor: mobile ? 2 : 1,
    };
    const still = await browser.newPage({ ...options, reducedMotion: 'reduce' });
    for (const scene of ['iris', 'trace', 'formation', 'review']) {
      const stem = scene + '-' + label;
      if (target && target !== stem) continue;
      await still.goto(base + '#' + scene);
      await still.locator('#' + scene).waitFor();
      await still.evaluate(() => document.fonts.ready);
      await still.waitForTimeout(400);
      await still.screenshot({ path: 'docs/previews/' + stem + '.png', fullPage: true });
      if (scene === 'review') continue;
      const context = await browser.newContext({
        ...options,
        recordVideo: { dir: scratch, size: viewport },
      });
      const page = await context.newPage();
      const video = page.video();
      const art = page.locator('#' + scene + ' .art-button');
      page.on('pageerror', (error) => {
        throw error;
      });
      await page.goto(base + '#' + scene);
      await page.evaluate(() => document.fonts.ready);
      const beat = (ms) => page.waitForTimeout(ms);
      const press = (el) => (mobile ? el.tap() : el.click());
      await beat(1650);
      await press(art);
      await beat(1850);
      if (!mobile) {
        await page.mouse.move(1050, 310, { steps: 18 });
        await page.mouse.move(785, 480, { steps: 18 });
      }
      await press(art);
      await beat(1670);
      await press(page.locator('#' + scene + ' .join'));
      await beat(550);
      await page.selectOption('#sample', 'demo');
      await beat(380);
      await page.check('#optin');
      await beat(450);
      await press(page.locator('#join'));
      await beat(1300);
      await press(page.locator('#action'));
      await beat(720);
      await press(page.locator('#signup .close'));
      await beat(620);
      await context.close();
      const file = await video.path();
      const out = 'docs/motion/' + stem + '.mp4';
      execFileSync('ffmpeg', [
        '-hide_banner',
        '-loglevel',
        'error',
        '-y',
        '-ss',
        '0.26',
        '-i',
        file,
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
        out,
      ]);
      if (mobile) {
        execFileSync('ffmpeg', [
          '-loglevel',
          'error',
          '-y',
          '-i',
          out,
          '-an',
          '-vf',
          'fps=12,scale=324:-2:flags=lanczos',
          '-c:v',
          'libwebp_anim',
          '-quality',
          '70',
          '-compression_level',
          '3',
          '-loop',
          '0',
          'docs/motion/' + scene + '.webp',
        ]);
      }
      console.log(out);
    }
    await still.close();
  }
} finally {
  await browser.close();
  rmSync(scratch, { recursive: true, force: true });
}
