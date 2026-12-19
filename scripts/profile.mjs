// JSONL output. One extended and one 8 s home visit, plus two short visits to each secondary page.
import { compare } from './compare.mjs';
import { globSync } from 'node:fs';
import { setTimeout as wait } from 'node:timers/promises';
import assert from 'node:assert/strict';

async function sample({ open, origin, profile }, route) {
  const home = route === '/';
  const extended = home && profile.run === 1;
  const page = await open();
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
  await page.goto(origin + route);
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
  const early = await read(home ? 8000 : 2000);
  const begin = extended ? await read(12000) : null;
  const end = extended ? await read(18500) : early;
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
    ...profile,
    route,
    ...pageData,
    CLS: +end.cls.toFixed(4),
    LCP: end.lcp,
    active: phase(zero, early),
    late: begin ? phase(begin, end) : undefined,
  };
  if (extended) {
    assert.equal(await page.getAttribute('#motion', 'aria-label'), 'Replay motion');
    await page.click('#motion');
    await wait(600);
    await page.click('.tools a');
    await wait(3000);
    assert.ok(
      await page.locator('#overview').evaluate((el) => el.getBoundingClientRect().bottom <= 1),
    );
    const away = await read(0);
    await wait(2000);
    result.offscreen = phase(away, await read(0));
    for (const sample of [result.late, result.offscreen]) {
      assert.equal(sample.changes, 0);
      assert.equal(sample.callbacks, 0);
    }
  }
  console.log(JSON.stringify(result));
  await page.close();
}

await compare(2, async (target) => {
  if (!process.argv.includes('--routes')) await sample(target, '/');
  if (!process.argv.includes('--home')) {
    const files = globSync('**/*.html', { cwd: target.dir }).sort();
    for (const file of files) {
      if (process.argv.includes('--technology') && file !== 'technology/index.html') continue;
      if (file !== 'index.html') await sample(target, '/' + file.replace(/index\.html$/, ''));
    }
  }
});
