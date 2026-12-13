import { chromium } from '@playwright/test';
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
for (const [width, height] of [
  [390, 844],
  [1440, 900],
]) {
  for (const name of ['iris', 'trace', 'formation']) {
    const page = await browser.newPage({
      viewport: { width, height },
      deviceScaleFactor: width === 390 ? 2 : 1,
    });
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Performance.enable');
    await page.addInitScript(() => {
      window.shifts = 0;
      window.paints = [];
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) if (!e.hadRecentInput) window.shifts += e.value;
      }).observe({ type: 'layout-shift', buffered: true });
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) window.paints.push(e.startTime);
      }).observe({ type: 'largest-contentful-paint', buffered: true });
    });
    await page.goto('http://127.0.0.1:4326/#' + name);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1750);
    const before = Object.fromEntries(
      (await cdp.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]),
    );
    const sample = await page.evaluate(async () => {
      const dts = [];
      const t0 = performance.now();
      await new Promise((resolve) => {
        let prev = 0;
        function tick(t) {
          if (prev) dts.push(t - prev);
          prev = t;
          if (t - t0 >= 3200) resolve();
          else requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      });
      const total = performance
        .getEntriesByType('resource')
        .concat(performance.getEntriesByType('navigation'))
        .reduce((a, v) => a + v.encodedBodySize, 0);
      dts.sort((a, b) => a - b);
      return {
        fps: Math.round((1000 * dts.length) / dts.reduce((a, b) => a + b, 0)),
        p95: Math.round(dts[Math.floor(dts.length * 0.95)]),
        CLS: +window.shifts.toFixed(4),
        LCP: Math.round(window.paints.at(-1)),
        KiB: Math.round(total / 1024),
        longFrames: dts.filter((v) => v > 50).length,
      };
    });
    const after = Object.fromEntries(
      (await cdp.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]),
    );
    console.log(
      JSON.stringify({
        name,
        width,
        ...sample,
        taskPercent: Math.round(
          (100 * (after.TaskDuration - before.TaskDuration)) / (after.Timestamp - before.Timestamp),
        ),
        heapMB: Math.round(after.JSHeapUsedSize / 1048576),
      }),
    );
    await page.close();
  }
}
await browser.close();
