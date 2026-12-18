// JSONL against npm run review. Count page callbacks, not display frames or CPU utilization.
import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { setTimeout as wait } from 'node:timers/promises';

async function sample(browser, width, height, dpr) {
  const touch = dpr === 2;
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: dpr,
    isMobile: touch,
    hasTouch: touch,
    reducedMotion: 'no-preference',
  });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Performance.enable');
  await page.addInitScript(() => {
    const raf = window.requestAnimationFrame.bind(window);
    window.calls = 0;
    window.requestAnimationFrame = (callback) =>
      raf((time) => {
        window.calls++;
        callback(time);
      });
  });
  async function read() {
    const { metrics } = await cdp.send('Performance.getMetrics');
    const values = Object.fromEntries(metrics.map((m) => [m.name, m.value]));
    return { ...values, callbacks: await page.evaluate(() => window.calls) };
  }
  async function measure(ms, before = undefined) {
    const a = await read();
    if (before) await before();
    await wait(ms);
    const b = await read();
    const elapsed = b.Timestamp - a.Timestamp;
    return {
      ms: Math.round(1000 * elapsed),
      taskPercent: +((100 * (b.TaskDuration - a.TaskDuration)) / elapsed).toFixed(2),
      callbacks: b.callbacks - a.callbacks,
    };
  }

  const route = '/company/';
  const response = await page.goto('http://127.0.0.1:4326' + route);
  assert.ok(response.ok());
  await page.evaluate(() => document.fonts.ready);
  const button = page.locator('.boundary');
  const toggle = () => (touch ? button.tap() : button.click());
  const intro = await measure(3500);
  const idle = await measure(2000);
  const open = await measure(1800, toggle);
  assert.equal(await button.getAttribute('aria-pressed'), 'true');

  // Interrupt an in-flight close. Check suspension while covered, then resumption.
  await toggle();
  await wait(130);
  let menu, resumed;
  if (touch) {
    await page.locator('.menu summary').tap();
    await wait(160);
    assert.ok(await page.locator('.menu').evaluate((el) => el.open));
    menu = await measure(2000);
    resumed = await measure(350, () => page.keyboard.press('Escape'));
  }
  await page.evaluate(() =>
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }),
  );
  await wait(160);
  assert.ok(await button.evaluate((el) => el.getBoundingClientRect().bottom < 0));
  const offscreen = await measure(2000);
  const profile = { chromium: browser.version(), route, width, height, dpr };
  console.log(JSON.stringify({ ...profile, intro, idle, open, menu, resumed, offscreen }));
  assert.deepEqual(errors, []);
  assert.equal(await page.evaluate(() => document.hidden), false);
  for (const phase of [idle, menu, offscreen]) if (phase) assert.equal(phase.callbacks, 0);
  for (const phase of [intro, open, resumed]) if (phase) assert.ok(phase.callbacks > 1);
  await page.close();
}

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  await sample(browser, 390, 844, 2);
  await sample(browser, 1440, 900, 1);
} finally {
  await browser.close();
}
