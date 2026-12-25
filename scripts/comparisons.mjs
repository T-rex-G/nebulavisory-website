// node scripts/comparisons.mjs ../reviewed/dist dist [--out=docs/comparisons] [--clip]
// Both builds are served on loopback, one at a time. Desktop reads top to
// bottom, phone left to right. The separator sits outside the captured pixels.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { compare } from './compare.mjs';
import { travel } from './capture-company.mjs';

const args = process.argv.slice(2);
assert.equal(
  args.filter((v) => !v.startsWith('--')).length,
  2,
  'Supply two static build directories',
);
const output = args.find((v) => v.startsWith('--out='))?.slice(6) ?? 'docs/comparisons';
mkdirSync(output, { recursive: true });
const sources = new Map();
const chapters = ['adversarial', 'defense', 'autonomy', 'assurance'];
const separator = 6;
let captures = 0;

async function pair(name, current, phone) {
  if (!sources.has(name)) {
    sources.set(name, current);
    return;
  }
  const earlier = sources.get(name);
  sources.delete(name);
  const [a, b] = await Promise.all([earlier, current].map((image) => sharp(image).metadata()));
  assert.equal(a.width, b.width);
  const width = phone ? a.width + separator + b.width : a.width;
  const height = phone ? Math.max(a.height, b.height) : a.height + separator + b.height;
  const line = {
    create: {
      width: phone ? separator : width,
      height: phone ? height : separator,
      channels: 3,
      background: '#555',
    },
  };
  await sharp({ create: { width, height, channels: 3, background: '#020202' } })
    .composite([
      { input: earlier, top: 0, left: 0 },
      { input: line, top: phone ? 0 : a.height, left: phone ? a.width : 0 },
      {
        input: current,
        top: phone ? 0 : a.height + separator,
        left: phone ? a.width + separator : 0,
      },
    ])
    .webp({ quality: 93, effort: 3, smartSubsample: true })
    .toFile(join(output, name + '.webp'));
  console.log(name, width, height);
  captures++;
}

await compare(1, async ({ open, origin, profile }) => {
  const phone = profile.width === 390;
  const page = await open();
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  const cdp = await page.context().newCDPSession(page);
  page.setDefaultTimeout(7000);
  async function visit(path) {
    const result = await page.goto(origin + path);
    assert.ok(result.ok());
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        [...document.images]
          .filter((i) => i.currentSrc && i.getClientRects().length && i.loading !== 'lazy')
          .map((i) => i.decode()),
      );
    });
  }
  async function frame(name, section) {
    // A section may exceed a single viewport. Reset scroll before taking a
    // page-relative clip so fixed controls remain in their intended position.
    let clip;
    if (section) {
      clip = await page.locator(section).evaluate((node) => {
        scrollTo({ top: 0, behavior: 'instant' });
        const box = node.getBoundingClientRect();
        const y = Math.ceil(box.top);
        return {
          x: 0,
          y,
          width: innerWidth,
          height: Math.floor(box.bottom) - y,
          scale: devicePixelRatio,
        };
      });
      assert.ok(clip.height > 200);
    }
    await page.evaluate(async () => {
      await new Promise(requestAnimationFrame);
      await new Promise(requestAnimationFrame);
    });
    const { data } = await cdp.send('Page.captureScreenshot', {
      format: 'png',
      optimizeForSpeed: true,
      captureBeyondViewport: !!clip,
      clip,
    });
    await pair(name, Buffer.from(data, 'base64'), phone);
  }
  try {
    await visit('/');
    await page.locator('html.story-on .stage').waitFor();
    await page.waitForTimeout(1250);
    await frame(phone ? 'phone-hero' : 'hero');
    if (phone) {
      await page.locator('.menu summary').click();
      await page.waitForTimeout(390);
      await frame('phone-menu');
      await page.keyboard.press('Escape');
      await page.waitForTimeout(200);
    }
    await frame(phone ? 'phone-footer' : 'footer', 'footer');
    await frame(phone ? 'phone-close' : 'close', '#access');
    await frame(phone ? 'phone-approach' : 'approach', '.approach');
    await frame(phone ? 'phone-environments' : 'environments', '#applications');
    await frame(phone ? 'phone-intro' : 'intro', '.premise');
    for (const id of phone ? ['defense'] : chapters) {
      const section = page.locator('#story #' + id);
      if (phone) {
        // Honor mobile anchor clearance beneath the pinned drawing.
        await section.evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
      } else await travel(section, 0.5, 0);
      const current = page.locator('.stage a[aria-current]');
      await page.locator('.stage a[href="#' + id + '"][aria-current]').waitFor();
      assert.equal(await current.count(), 1);
      assert.ok(await section.locator('h3').isVisible());
      await page.waitForTimeout(280);
      // Keep the sticky frame and the current reading. Leave adjacent chapters
      // outside the image without changing the live scroll state or page styles.
      const clip = await section.evaluate((node) => {
        const figure = document.querySelector('#story .stage .plate').getBoundingClientRect();
        const copy = node.querySelector('.chapter-copy').getBoundingClientRect();
        const y = Math.max(0, Math.floor(Math.min(figure.top, copy.top)) - 28);
        const bottom = Math.min(innerHeight, Math.ceil(Math.max(figure.bottom, copy.bottom)) + 28);
        return { x: 0, y, width: innerWidth, height: bottom - y };
      });
      await pair(
        phone ? 'phone-defense' : 'story-' + id,
        await page.screenshot({ clip, scale: 'device' }),
        phone,
      );
    }
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await visit('/company/');
    await page.locator('.boundary').waitFor();
    if (!phone) await frame('company-closed', '.company');
    await page.locator('.toggle-core').click();
    const layer = page.locator('.layers button').nth(2);
    await layer.click();
    assert.equal(await layer.getAttribute('aria-pressed'), 'true');
    await frame(phone ? 'phone-open' : 'company-open', '.company');
    if (!phone) {
      await frame('mission', '#mission');
      await visit('/technology/');
      const pin = page.locator('.pins button').nth(1);
      await pin.click();
      assert.equal(await pin.getAttribute('aria-pressed'), 'true');
      await frame('technology', '#systems');
      const step = page.locator('.switches button').nth(1);
      await step.click();
      assert.equal(await step.getAttribute('aria-pressed'), 'true');
      await frame('decision', '#decision');
      await visit('/research/');
      await page.evaluate(async () =>
        Promise.all(
          [...document.querySelectorAll('.index img')].map((img) => {
            img.loading = 'eager';
            return img.decode();
          }),
        ),
      );
      await frame('research', 'main .index');
      for (const id of chapters) {
        const topic = page.locator('#' + id + ' details.topic');
        if (!(await topic.evaluate((el) => el.open))) await topic.locator('summary').click();
        assert.ok(await topic.evaluate((el) => el.open));
        const picture = page.locator('#' + id + ' .model img');
        if (await picture.count()) {
          await picture.scrollIntoViewIfNeeded();
          await picture.evaluate((img) => img.decode());
        }
        await frame('research-' + id, '#' + id);
      }
      await visit('/trust/');
      await frame('trust', 'main');
      await visit('/contact/');
      await frame('contact', 'main');
      await visit('/early-access/');
      await frame('early-access', 'main');
      const missing = await page.goto(origin + '/not-here/');
      assert.equal(missing.status(), 404);
      await page.evaluate(() => document.fonts.ready);
      await frame('missing', 'main');
    }
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
});
assert.equal(sources.size, 0);
assert.equal(captures, 33);

if (args.includes('--clip')) {
  // Continuous segment of the actual captured phone tour, no overlays or retiming.
  execFileSync('ffmpeg', [
    '-y',
    '-loglevel',
    'error',
    '-ss',
    '9.4',
    '-i',
    'docs/motion/phone.mp4',
    '-t',
    '13.6',
    '-an',
    '-c:v',
    'libx264',
    '-crf',
    '18',
    '-threads',
    '2',
    '-pix_fmt',
    'yuv420p',
    '-movflags',
    '+faststart',
    join(output, 'chapters.mp4'),
  ]);
  execFileSync('ffmpeg', [
    '-y',
    '-loglevel',
    'error',
    '-i',
    join(output, 'chapters.mp4'),
    '-vf',
    'fps=14',
    '-c:v',
    'libwebp_anim',
    '-quality',
    '78',
    '-compression_level',
    '3',
    '-loop',
    '0',
    join(output, 'chapters.webp'),
  ]);
}
