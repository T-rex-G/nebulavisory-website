// Compare static builds on ephemeral loopback servers. Pass one or more dist paths.
// For both corporate concepts, replay and measure a further offscreen interval.
import { createServer } from 'node:http';
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { extname, resolve, join, basename, dirname } from 'node:path';
import { once } from 'node:events';
import { setTimeout as wait } from 'node:timers/promises';
import assert from 'node:assert/strict';

const dirs = process.argv.slice(2).map((dir) => resolve(dir));
if (!dirs.length) dirs.push(resolve('dist'));

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.avif': 'image/avif',
};

function serve(dir) {
  const headers = Object.fromEntries(
    readFileSync(join(dir, '_headers'), 'utf8')
      .trim()
      .split('\n')
      .slice(1)
      .map((line) => line.trim().split(/: (.*)/)),
  );
  return createServer((req, res) => {
    const path = new URL(req.url, 'http://localhost').pathname;
    const file = path === '/' ? '/index.html' : path;
    try {
      const bytes = readFileSync(join(dir, file));
      res
        .writeHead(200, { ...headers, 'content-type': types[extname(file)] || 'text/plain' })
        .end(bytes);
    } catch {
      res.writeHead(404, headers).end();
    }
  }).listen(0, '127.0.0.1');
}

async function sample(browser, dir, url, width, height, dpr) {
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: dpr,
    isMobile: dpr === 2,
    reducedMotion: 'no-preference',
  });
  const faults = [];
  page.on('pageerror', (e) => faults.push(e.message));
  page.on('response', (r) => {
    if (!r.ok()) faults.push(r.status());
  });
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Performance.enable');
  await page.addInitScript(() => {
    window.bench = { callbacks: 0, changes: 0, cls: 0, lcp: 0 };
    const raf = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (cb) =>
      raf((t) => {
        window.bench.callbacks++;
        cb(t);
      });
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) if (!e.hadRecentInput) window.bench.cls += e.value;
    }).observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) window.bench.lcp = e.startTime;
    }).observe({ type: 'largest-contentful-paint', buffered: true });
    document.addEventListener('DOMContentLoaded', () => {
      new MutationObserver((entries) => {
        window.bench.changes += entries.length;
      }).observe(document.querySelector('main'), { attributes: true, subtree: true });
    });
  });
  await page.goto(url);
  await page.evaluate(() => document.fonts.ready);
  const start = performance.now();
  async function read(at) {
    if (at > 0) await wait(Math.max(0, at - (performance.now() - start)));
    const metrics = Object.fromEntries(
      (await cdp.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]),
    );
    const counters = await page.evaluate(() => ({ ...window.bench }));
    return { ...metrics, ...counters };
  }
  const phase = (a, b) => ({
    ms: Math.round((b.Timestamp - a.Timestamp) * 1000),
    taskPercent: +((100 * (b.TaskDuration - a.TaskDuration)) / (b.Timestamp - a.Timestamp)).toFixed(
      2,
    ),
    callbacks: b.callbacks - a.callbacks,
    changes: b.changes - a.changes,
    layout: b.LayoutCount - a.LayoutCount,
    heapMiB: +(b.JSHeapUsedSize / 1048576).toFixed(2),
  });
  const zero = await read(0);
  const early = await read(8000);
  const begin = await read(20000);
  const end = await read(32000);
  const pageData = await page.evaluate(() => ({
    KiB: Math.round(
      ['navigation', 'resource']
        .flatMap((t) => performance.getEntriesByType(t))
        .reduce((sum, item) => sum + item.encodedBodySize, 0) / 1024,
    ),
    processorCount: navigator.hardwareConcurrency,
    artwork: performance
      .getEntriesByType('resource')
      .filter((r) => r.name.endsWith('.webp'))
      .map((r) => r.name.split('/').pop()),
    hidden: document.hidden,
  }));
  assert.equal(pageData.hidden, false);
  assert.deepEqual(faults, []);
  const result = {
    build: basename(dirname(dir)),
    width,
    height,
    dpr,
    chromium: browser.version(),
    ...pageData,
    CLS: +end.cls.toFixed(4),
    LCP: end.lcp,
    active: phase(zero, early),
    late: phase(begin, end),
  };
  if (await page.locator('.instrument .focus-control').count()) {
    assert.equal(await page.getAttribute('#motion', 'aria-label'), 'Replay motion');
    await page.click('#motion');
    await wait(600);
    await page.click('.tools a');
    await wait(5200);
    assert.ok(
      await page.locator('#overview').evaluate((el) => el.getBoundingClientRect().bottom <= 1),
    );
    const away = await read(0);
    await wait(5500);
    result.offscreen = phase(away, await read(0));
    for (const sample of [result.late, result.offscreen]) {
      assert.equal(sample.changes, 0);
      assert.equal(sample.callbacks, 0);
    }
  }
  console.log(JSON.stringify(result));
  await page.close();
}
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  for (const dir of dirs) {
    const server = serve(dir);
    try {
      await once(server, 'listening');
      const url = 'http://127.0.0.1:' + server.address().port + '/';
      for (const [width, height, dpr] of [
        [390, 844, 2],
        [1440, 900, 1],
      ])
        await sample(browser, dir, url, width, height, dpr);
    } finally {
      server.close();
    }
  }
} finally {
  await browser.close();
}
