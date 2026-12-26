// From the project root, with the local review server open.
// Use --motion for one continuous real-time browser stream per size.
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
const base = 'http://127.0.0.1:4387/';
const motion = process.argv.includes('--motion');
const root = fileURLToPath(new URL('review/', import.meta.url));
const scratch = process.env.TMPDIR || '/tmp';
const sizes = {
  phone: [390, 844],
  desk: [1440, 900],
  tablet: [820, 1180],
  laptop: [1280, 720],
  wide: [2560, 1080],
};
const b = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ['--enable-unsafe-swiftshader'],
});
try {
  for (const name of (process.env.CASES || 'horizon,proof,current').split(',')) {
    const dir = join(root, name);
    await mkdir(dir, { recursive: true });
    for (const size of (
      process.env.VIEWS || (motion ? 'phone,desk' : 'phone,desk,tablet,laptop,wide')
    ).split(',')) {
      console.log(name, size);
      const [width, height] = sizes[size];
      const phone = size === 'phone';
      const viewport = { width, height };
      const context = await b.newContext({
        viewport,
        deviceScaleFactor: 1,
        isMobile: phone,
        hasTouch: phone,
        recordVideo: motion ? { dir: scratch, size: viewport } : undefined,
      });
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.setDefaultTimeout(6500);
      const cdp = await context.newCDPSession(page);
      const pause = (ms) => page.waitForTimeout(ms);
      const file = (tag) => join(dir, size + tag);
      const snap = async (tag, full = false) => {
        const clip = {
          x: 0,
          y: 0,
          width,
          height: full ? await page.evaluate(() => document.documentElement.scrollHeight) : height,
          scale: 1,
        };
        const data = await cdp.send('Page.captureScreenshot', {
          format: 'webp',
          quality: full ? 84 : 92,
          captureBeyondViewport: full,
          ...(full ? { clip } : {}),
        });
        await writeFile(file(tag + '.webp'), Buffer.from(data.data, 'base64'));
      };
      const move = async (selector, time, block = 0) =>
        page.evaluate(
          async ([selector, time, block]) => {
            const el = document.querySelector(selector);
            const to =
              el.getBoundingClientRect().top + scrollY - (innerHeight - el.offsetHeight) * block;
            const from = scrollY;
            const end = Math.max(
              0,
              Math.min(document.documentElement.scrollHeight - innerHeight, to),
            );
            const start = performance.now();
            await new Promise((done) => {
              function advance(now) {
                const t = Math.max(0, Math.min(1, (now - start) / time));
                scrollTo(0, from + (end - from) * (0.5 - 0.5 * Math.cos(Math.PI * t)));
                if (t < 1) requestAnimationFrame(advance);
                else done();
              }
              requestAnimationFrame(advance);
            });
          },
          [selector, time, block],
        );
      const press = async (selector, i = 0) => {
        const l = page.locator(selector).nth(i);
        if (phone) await l.tap();
        else await l.click();
      };
      await page.goto(base + name);
      await page.evaluate(() => document.fonts.ready);
      await pause(motion ? 680 : 260);
      if (!motion) await snap('');
      if (phone || size === 'desk') {
        await press('.directory summary');
        await pause(motion ? 890 : 380);
        if (!motion) await snap('-menu');
        await press('.directory summary');
        await pause(150);
        await press('.tune');
        await pause(motion ? 1510 : 1650);
        if (!motion) await snap('-active');
        if (motion) {
          await move('#focus', 1440, 0.5);
          await pause(920);
        }
        await move('.story', motion ? 1340 : 40);
        await pause(motion ? 1260 : 340);
        const sequence = motion ? [1, 2, 1] : [1];
        for (const i of sequence) {
          await press('.switches button', i);
          await pause(1510);
          assert.equal(await page.locator('.story').getAttribute('data-step'), String(i));
        }
        if (!motion) await snap('-example');
        await move('#research', motion ? 1970 : 30, 0.5);
        await press('.questions summary', 1);
        await pause(motion ? 900 : 220);
        if (name === 'horizon') {
          await move('.orb', motion ? 1500 : 30, 0.5);
          await pause(400);
          await press('.orb-toggle');
          await pause(940);
          await press('.orb-choices button', 2);
          await pause(780);
          if (!motion) await snap('-company');
          if (motion) {
            await press('.orb-right');
            await pause(740);
            await press('.orb-choices button', 3);
            await pause(810);
            await press('.orb-toggle');
            await pause(930);
          }
        } else {
          await move('#company', motion ? 1450 : 30, 0.45);
          await press('#company summary', 0);
          await pause(motion ? 1180 : 300);
          if (!motion) await snap('-company');
        }
        await move('footer', motion ? 1690 : 40, 1);
        await pause(motion ? 1410 : 450);
        if (!motion) {
          await snap('-close');
          // The print-like overview uses each document's own reduced-motion state.
          await page.emulateMedia({ reducedMotion: 'reduce' });
          await page.goto(base + name + '#home');
          await page.reload();
          await page.evaluate(async () => {
            scrollTo(0, 0);
            await document.fonts.ready;
            await Promise.all(
              [...document.images].map((img) => {
                img.loading = 'eager';
                return img.decode();
              }),
            );
          });
          await pause(220);
          await snap('-full', true);
        }
      }
      assert.deepEqual(errors, []);
      const video = page.video();
      await context.close();
      if (video) {
        const src = await video.path();
        execFileSync('ffmpeg', [
          '-v',
          'error',
          '-y',
          '-i',
          src,
          '-an',
          '-c:v',
          'libx264',
          '-threads',
          '2',
          '-crf',
          '24',
          '-preset',
          'veryfast',
          '-pix_fmt',
          'yuv420p',
          '-movflags',
          '+faststart',
          file('.mp4'),
        ]);
        if (phone)
          execFileSync('ffmpeg', [
            '-v',
            'error',
            '-y',
            '-i',
            src,
            '-t',
            '4.6',
            '-vf',
            'fps=8,scale=336:-2',
            '-c:v',
            'libwebp_anim',
            '-quality',
            '70',
            '-loop',
            '0',
            file('-motion.webp'),
          ]);
        await video.delete();
      }
    }
  }
} finally {
  await b.close();
}
