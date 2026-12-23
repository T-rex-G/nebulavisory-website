// From the v0.5 checkout with the comparison sites built, on an otherwise idle host:
// node scripts/pair.mjs ../early/dist ../reviewed/dist dist > pairs.jsonl
// Two alternating rounds, two viewports. Each JSON line is a fresh Chromium visit.
import { compare } from './compare.mjs';
import assert from 'node:assert/strict';
import { setTimeout as wait } from 'node:timers/promises';

// Installed in the test document before application scripts, never in the build.
function observe(company) {
  const data = { lcpMs: null, callbacks: 0, gaps: [], longTasks: [], shifts: [] };
  new PerformanceObserver((list) => {
    for (const e of list.getEntries()) data.longTasks.push([Math.round(e.startTime), e.duration]);
  }).observe({ type: 'longtask', buffered: true });
  new PerformanceObserver((list) => {
    for (const e of list.getEntries())
      if (!e.hadRecentInput) data.shifts.push([Math.round(e.startTime), e.value]);
  }).observe({ type: 'layout-shift', buffered: true });
  window.probe = data;
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) data.lcpMs = entry.startTime;
  }).observe({ type: 'largest-contentful-paint', buffered: true });
  if (!company) return;

  const raf = window.requestAnimationFrame.bind(window);
  // Count callbacks that actually ran. Keep the browser's native cancellation IDs.
  window.requestAnimationFrame = (callback) =>
    raf((t) => {
      data.callbacks++;
      callback.call(window, t);
    });

  // This independent monitor samples browser frame opportunities during active
  // windows only. It contributes to task time but never to the page callback count.
  let id, previous;
  const measure = (time) => {
    if (previous !== undefined) data.gaps.push(time - previous);
    previous = time;
    id = raf(measure);
  };
  data.start = () => {
    previous = undefined;
    data.gaps = [];
    id = raf(measure);
  };
  data.stop = () => {
    cancelAnimationFrame(id);
    return data.gaps;
  };

  // No forced layout in the critical path. Measure the unhide and the next
  // animation opportunity, separately from Chromium's first contentful paint.
  document.addEventListener('DOMContentLoaded', () => {
    const button = document.querySelector('.boundary');
    const ready = () => {
      if (button.hidden) return;
      observer.disconnect();
      data.readyMs = performance.now();
      raf(() => (data.firstFrameMs = performance.now()));
    };
    const observer = new MutationObserver(ready);
    observer.observe(button, { attributes: true, attributeFilter: ['hidden'] });
    ready();
    button.addEventListener(
      'click',
      (event) => {
        raf(() => (data.clickToRafMs = performance.now() - event.timeStamp));
      },
      { capture: true, once: true },
    );
  });
}

function timings() {
  const [doc] = performance.getEntriesByType('navigation');
  const resources = [doc, ...performance.getEntriesByType('resource')];
  const sum = (field) => Math.round(resources.reduce((n, r) => n + r[field], 0) / 1024);
  return {
    bodyKiB: sum('encodedBodySize'),
    transferKiB: sum('transferSize'),
    domInteractiveMs: doc.domInteractive,
    fcpMs: performance.getEntriesByName('first-contentful-paint')[0]?.startTime,
    readyMs: window.probe.readyMs,
    firstFrameMs: window.probe.firstFrameMs,
    lcpMs: window.probe.lcpMs,
  };
}

const round = (value) => +value.toFixed(2);
async function companySample(page) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Performance.enable');
  let paints = 0;
  cdp.on('LayerTree.layerPainted', () => paints++);
  await cdp.send('LayerTree.enable');
  async function read() {
    const { metrics } = await cdp.send('Performance.getMetrics');
    const values = Object.fromEntries(metrics.map(({ name, value }) => [name, value]));
    return { ...values, paints, calls: await page.evaluate(() => window.probe.callbacks) };
  }

  async function phase(duration, active = false, activate = false) {
    if (active) await page.evaluate(() => window.probe.start());
    const a = await read();
    if (activate) await page.click('.boundary');
    await wait(duration);
    const b = await read();
    const elapsed = b.Timestamp - a.Timestamp;
    const task = b.TaskDuration - a.TaskDuration;
    const result = {
      ms: Math.round(elapsed * 1000),
      taskMs: round(task * 1000),
      taskPercent: round((100 * task) / elapsed),
      callbacks: b.calls - a.calls,
      layerPaints: b.paints - a.paints,
    };
    if (active) {
      const gaps = await page.evaluate(() => window.probe.stop());
      assert.ok(gaps.length > 1);
      gaps.sort((x, y) => x - y);
      result.intervals = gaps.length;
      result.p95GapMs = round(gaps[Math.ceil(gaps.length * 0.95) - 1]);
      result.maxGapMs = round(gaps.at(-1));
    }
    return result;
  }

  const button = page.locator('.boundary');
  await button.waitFor({ state: 'visible' });
  await button.scrollIntoViewIfNeeded();
  const intro = await phase(3350, true);
  const idle = await phase(600);
  const initial = await page.evaluate(timings);
  assert.ok(Number.isFinite(initial.firstFrameMs));
  const open = await phase(1850, true, true);
  assert.equal(await button.getAttribute('aria-pressed'), 'true');
  const delay = await page.evaluate(() => window.probe.clickToRafMs);
  assert.ok(Number.isFinite(delay) && delay >= 0);

  await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
  await wait(160);
  assert.ok(await button.evaluate((el) => el.getBoundingClientRect().bottom < 0));
  const offscreen = await phase(1000);
  await cdp.send('HeapProfiler.collectGarbage');
  const heapMiB = round((await read()).JSHeapUsedSize / 1048576);
  return { ...initial, intro, idle, open, clickToRafMs: round(delay), offscreen, heapMiB };
}

await compare(2, async ({ open, origin, profile }) => {
  for (const route of ['/company/', '/']) {
    const page = await open();
    const faults = [];
    page.on('pageerror', (e) => faults.push(e.message));
    page.on('response', (r) => {
      if (!r.ok()) faults.push([r.status(), r.url()]);
    });
    try {
      const company = route === '/company/';
      await page.addInitScript(observe, company);
      await page.goto(origin + route);
      await page.evaluate(() => document.fonts.ready);
      if (!company) await wait(2200);
      const data = company ? await companySample(page) : await page.evaluate(timings);
      const events = await page.evaluate(() => ({
        longTasks: window.probe.longTasks,
        shifts: window.probe.shifts,
      }));
      Object.assign(data, events);
      assert.deepEqual(faults, []);
      assert.equal(await page.evaluate(() => document.hidden), false);
      assert.ok(data.lcpMs > 0);
      console.log(JSON.stringify({ ...profile, route, ...data }));
    } finally {
      await page.close();
    }
  }
});
