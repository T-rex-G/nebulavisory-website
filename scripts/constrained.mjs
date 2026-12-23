// Stress the first screen on loopback, independently of the unthrottled paired study.
// Chromium network emulation is an approximation. This is not a device or field sample.
import { compare } from './compare.mjs';
import assert from 'node:assert/strict';

await compare(2, async ({ open, origin, profile }) => {
  if (profile.width !== 390) return;
  for (const route of ['/', '/company/']) {
    const page = await open();
    const session = await page.context().newCDPSession(page);
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('request', (r) => {
      if (!r.url().startsWith(origin + '/')) errors.push(r.url());
    });
    await session.send('Network.enable');
    await session.send('Network.setCacheDisabled', { cacheDisabled: true });
    await session.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: 150,
      downloadThroughput: 200000,
      uploadThroughput: 94000,
    });
    await session.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await page.addInitScript(() => {
      const sample = (window.timing = { lcpMs: 0, shifts: [], tasks: [], destinationMs: null });
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) sample.lcpMs = Math.round(e.startTime);
      }).observe({ type: 'largest-contentful-paint', buffered: true });
      new PerformanceObserver((list) => {
        for (const e of list.getEntries())
          if (!e.hadRecentInput) sample.shifts.push([Math.round(e.startTime), e.value]);
      }).observe({ type: 'layout-shift', buffered: true });
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) sample.tasks.push([Math.round(e.startTime), e.duration]);
      }).observe({ type: 'longtask', buffered: true });
      document.addEventListener(
        'DOMContentLoaded',
        () => {
          const link = document.querySelector('main a[href]');
          if (link) sample.destinationMs = Math.round(performance.now());
        },
        { once: true },
      );
    });
    const response = await page.goto(origin + route);
    assert.equal(response.status(), 200);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1800);
    const destination = page.locator('main a[href]').first();
    assert.ok(await destination.isVisible());
    const control = page.locator(route === '/' ? '.focus-control' : '.toggle-core');
    const flag = route === '/' ? 'aria-pressed' : 'aria-expanded';
    assert.equal(await control.getAttribute(flag), 'false');
    await control.evaluate((el) =>
      el.addEventListener(
        'click',
        (e) => {
          requestAnimationFrame(() =>
            requestAnimationFrame(() => {
              window.timing.clickToTwoCallbacksMs = Math.round(performance.now() - e.timeStamp);
            }),
          );
        },
        { once: true },
      ),
    );
    await control.click();
    await page.waitForFunction(() => Number.isFinite(window.timing.clickToTwoCallbacksMs));
    assert.equal(await control.getAttribute(flag), 'true');
    await page.waitForTimeout(1250);
    const metrics = await page.evaluate(() => ({
      ...window.timing,
      fcpMs: Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime),
      requests: performance.getEntriesByType('resource').length + 1,
    }));
    assert.ok(metrics.lcpMs > 0 && metrics.destinationMs > 0 && metrics.fcpMs > 0);
    assert.deepEqual(errors, []);
    console.log(JSON.stringify({ ...profile, route, ...metrics }));
    await page.close();
  }
});
