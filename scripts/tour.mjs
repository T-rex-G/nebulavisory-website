// Run with the compiled preview on 4326. One uninterrupted, silent browser take
// per size, no staging classes or modified animation clocks. --check only tries
// the route and interaction script without recording or waiting at each stop.
import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const origin = 'http://127.0.0.1:4326';
const check = process.argv.includes('--check');
const takes = process.argv.slice(2).filter((arg) => arg !== '--check');
for (const take of takes) assert.ok(['phone', 'desktop'].includes(take));
const dir = mkdtempSync(join(tmpdir(), 'nv-tours-'));
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ['--enable-unsafe-swiftshader'],
});

async function take(name) {
  const phone = name === 'phone';
  const viewport = phone ? { width: 390, height: 844 } : { width: 1440, height: 900 };
  const ctx = await browser.newContext({
    viewport,
    isMobile: phone,
    hasTouch: phone,
    deviceScaleFactor: phone ? 2 : 1,
    reducedMotion: 'no-preference',
    recordVideo: check ? undefined : { dir, size: viewport },
  });
  const page = await ctx.newPage(),
    video = page.video();
  page.setDefaultTimeout(5500);
  const session = await ctx.newCDPSession(page);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('request', (r) => {
    if (!r.url().startsWith(origin + '/') || r.method() !== 'GET') errors.push(r.url());
  });
  const node = (s) => page.locator(s);
  const wait = (ms) => page.waitForTimeout(check ? Math.min(80, ms) : ms);
  const activate = async (el) => {
    if (phone) await el.tap();
    else {
      await el.hover();
      await wait(130);
      await el.click({ delay: 40 });
    }
  };
  async function choose(s, i = 0) {
    const el = node(s).nth(i);
    await activate(el);
    assert.equal(await el.getAttribute('aria-pressed'), 'true', s);
  }
  // Only scroll position is driven. The application owns the animations,
  // sticky layout, frame budget and relationship between poses and text.
  async function scroll(s, place, ms, pause = 0) {
    await node(s).evaluate(
      async (el, { place, ms }) => {
        const r = el.getBoundingClientRect(),
          start = scrollY;
        const end = Math.max(
          0,
          Math.min(
            document.documentElement.scrollHeight - innerHeight,
            start + r.top + (place ? r.height / 2 - innerHeight * place : 0),
          ),
        );
        await new Promise((resolve) => {
          const begin = performance.now();
          function step(now) {
            const t = ms ? Math.max(0, Math.min(1, (now - begin) / ms)) : 1;
            scrollTo({ top: start + (end - start) * t * t * (3 - 2 * t), behavior: 'instant' });
            if (t < 1) requestAnimationFrame(step);
            else resolve();
          }
          requestAnimationFrame(step);
        });
      },
      { place, ms: check ? 0 : ms },
    );
    await wait(pause);
  }
  const mark = (label) => console.log(name, ((performance.now() - start) / 1000).toFixed(2), label);
  async function ready() {
    await page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise(requestAnimationFrame);
    });
  }
  async function visit(path, selector = 'footer', pause = 1330) {
    const link = node(selector + ' a[href="' + path + '"]:visible').first();
    const [response] = await Promise.all([
      page.waitForResponse((r) => r.url() === origin + path && r.request().isNavigationRequest()),
      activate(link),
    ]);
    assert.equal(response.status(), 200);
    await page.waitForURL(origin + path);
    await ready();
    mark(path);
    await wait(pause);
  }
  async function drag() {
    const box = await node('.boundary').boundingBox();
    assert.ok(box);
    const y = box.y + box.height * 0.49;
    const span = Math.min(box.width * 0.45, 128);
    const x = (t) => box.x + box.width / 2 + (t - 0.5) * span;
    const touch = (type, t) =>
      session.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: type === 'touchEnd' ? [] : [{ x: x(t), y, id: 1, radiusX: 5, radiusY: 5 }],
      });
    const from = await page.evaluate(() => scrollY);
    if (phone) await touch('touchStart', 0);
    else {
      await page.mouse.move(x(0), y);
      await page.mouse.down();
    }
    const then = performance.now();
    for (let i = 1; i <= 30; i++) {
      const t = i / 30;
      await page.waitForTimeout(Math.max(0, then + 840 * t - performance.now()));
      if (phone) await touch('touchMove', t);
      else await page.mouse.move(x(t), y);
    }
    if (phone) await touch('touchEnd', 1);
    else await page.mouse.up();
    assert.equal(await page.evaluate(() => scrollY), from);
    assert.equal(await node('.boundary').getAttribute('aria-pressed'), 'false');
  }

  assert.equal((await page.goto(origin + '/')).status(), 200);
  await ready();
  const start = performance.now();
  mark('Home');
  await wait(1650);
  mark('Focus');
  await choose('.focus-control');
  await wait(2240);
  await activate(node('.focus-control'));
  await wait(1680);
  if (phone) {
    mark('Menu');
    await activate(node('.bar .menu > summary'));
    await node('.bar details[open]').waitFor();
    await wait(960);
    await activate(node('.bar .menu > summary'));
    await wait(460);
  } else {
    await node('.bar nav.wide a[href="/technology/"]').hover();
    await wait(430);
    await page.mouse.move(30, 25);
  }
  await scroll('#applications', phone ? 0.6 : 0.5, 1150, 900);
  await scroll('#research', 0, 990, 620);
  mark('Investigation');
  for (const [i, id] of [
    'adversarial',
    'defense',
    'autonomy',
    'assurance',
    'defense',
    'assurance',
  ].entries()) {
    const idx = [0, 1, 2, 3, 1, 3][i];
    if (i === 4) mark('Reverse');
    await scroll('#' + id, phone ? 0.7 : 0.5, i >= 4 ? 1390 : 1130, 650);
    await node('.stage canvas[data-frame="' + idx + '"]').waitFor();
  }
  mark('Research invitation');
  await scroll('#approach', 0.5, 1120, 810);
  await scroll('.closing', 0.4, 940, 560);
  await scroll('.endmark', 0.87, 950, 680);
  await visit('/technology/');
  mark('Draft comparison');
  await choose('.exclude');
  await node('.print.filtered').waitFor();
  await wait(1730);
  await activate(node('.exclude'));
  await wait(880);

  await scroll('#software', 0.5, 1450, 610);
  await scroll('#systems', 0.5, 1000, 560);
  mark('Compare builds');
  await choose('.pins button', 1);
  await wait(900);
  await choose('.build-options button', 1);
  await wait(980);
  await choose('.pins button', 2);
  await wait(850);
  await scroll('#directions', 0.5, 960, 500);
  await scroll('#decision', 0.5, 960, 500);
  mark('Recovery');
  for (const i of [1, 2]) {
    await choose('.switches button', i);
    await wait(900);
  }
  await scroll('.endmark', 0.88, 1400, 410);
  await visit('/research/');

  await scroll('#adversarial', phone ? 0.61 : 0.5, 1050, 660);
  await scroll('#defense', 0.5, 1040, 500);
  await activate(node('#defense summary'));
  await node('#defense details[open]').waitFor();
  mark('Research method');
  await wait(1020);
  await scroll('#autonomy', 0.5, 1120, 640);
  await scroll('#assurance', 0.5, 940, 540);
  await scroll('.endmark', 0.87, 1760, 380);
  await visit('/company/');

  await node('.boundary').waitFor();
  mark('Drag');
  await drag();
  await wait(880);
  mark('Open');
  await choose('.boundary');
  await node('#core-key').waitFor();
  await wait(1420);
  mark('Inspect');
  for (const i of [1, 2, 3]) {
    await choose('.layers button', i);
    await wait(1000);
  }
  mark('Reassemble');
  await activate(node('.toggle-core'));
  await wait(1150);
  await node('.boundary[aria-pressed="false"]').waitFor();
  await scroll('#mission', 0, 1150, 690);
  await scroll('#principles', 0.5, 1120, 710);
  await scroll('.endmark', 0.87, 1280, 410);
  await visit('/trust/');
  await scroll('#security', 0.42, 790, 690);
  await scroll('#ethics', 0.5, 900, 600);
  await scroll('#legal', 0.49, 1020, 750);
  await visit('/contact/', '.transom');
  await scroll('.letters', 0.5, 790, 580);
  await scroll('.disclosure', 0.43, 860, 700);
  await scroll('.endmark', 0.9, 990, 480);
  await visit('/early-access/', 'footer', 1890);
  assert.equal((await page.goto(origin + '/missing/page/')).status(), 404);
  await ready();
  mark('404');
  await wait(1270);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await visit('/', '.missing', 960);
  mark('Reduced motion');
  await scroll('#adversarial', 0.5, 1780, 1010);
  assert.equal(await node('.study:visible').count(), 4);
  assert.deepEqual(errors, []);
  const elapsed = (performance.now() - start) / 1000;
  await ctx.close();
  if (video) encode(name, await video.path(), elapsed);
}

function encode(name, file, elapsed) {
  const target = 'docs/horizon/' + name + '.mp4';
  const duration = Number(
    execFileSync('ffprobe', [
      '-v',
      'error',
      '-show_entries',
      'format=duration',
      '-of',
      'csv=p=0',
      file,
    ]).toString(),
  );
  assert.ok(duration > elapsed - 1);
  const ffmpeg = (...args) =>
    execFileSync('ffmpeg', ['-hide_banner', '-v', 'error', '-y', ...args]);
  // Trim only the initial empty page before the first document was ready.
  const trim = Math.max(0, duration - elapsed);
  ffmpeg(
    '-ss',
    trim.toFixed(3),
    '-i',
    file,
    '-an',
    '-c:v',
    'libx264',
    '-threads',
    '2',
    '-crf',
    name === 'phone' ? '20' : '24',
    '-pix_fmt',
    'yuv420p',
    '-movflags',
    '+faststart',
    '-preset',
    'veryfast',
    target,
  );
  assert.ok(statSync(target).size < 25e6);
  ffmpeg('-xerror', '-i', target, '-f', 'null', '-');
  console.log(target, elapsed.toFixed(2), 'seconds');
}
try {
  mkdirSync('docs/horizon', { recursive: true });
  for (const name of takes.length ? takes : ['phone', 'desktop']) await take(name);
} finally {
  await browser.close();
  rmSync(dir, { recursive: true, force: true });
}
