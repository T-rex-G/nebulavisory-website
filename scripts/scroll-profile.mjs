// Traverse all four chapters in six seconds, then check four seconds of settled inactivity.
// Pass the reviewed and candidate static build directories for three alternating pairs.
import { compare } from './compare.mjs';
import assert from 'node:assert/strict';

await compare(3, async ({ open, origin, profile }) => {
  const page = await open();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const session = await page.context().newCDPSession(page);
  await session.send('Performance.enable');
  const read = async () =>
    Object.fromEntries(
      (await session.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]),
    );
  const cost = (a, b) =>
    +((100 * (b.TaskDuration - a.TaskDuration)) / (b.Timestamp - a.Timestamp)).toFixed(2);
  await page.addInitScript(() => {
    window.calls = 0;
    const raf = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (fn) =>
      raf((t) => {
        window.calls++;
        fn(t);
      });
  });
  await page.goto(origin);
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() =>
    document.querySelector('#research').scrollIntoView({ behavior: 'instant' }),
  );
  await page.waitForTimeout(750);
  const start = await read();
  const motion = await page.evaluate(async () => {
    const rect = document.querySelector('#assurance').getBoundingClientRect();
    // Land at the center of the available reading area, accounting for either mobile rail.
    const inset =
      innerWidth < 721 ? document.querySelector('.stage').getBoundingClientRect().height : 0;
    const from = scrollY,
      distance = rect.top + rect.height / 2 - (innerHeight + inset) / 2;
    const gaps = [];
    const labels = new Set();
    await new Promise((resolve) => {
      let origin, previous;
      function drive(now) {
        origin ??= now;
        const phase = Math.min(1, (now - origin) / 6000);
        if (previous) gaps.push(now - previous);
        previous = now;
        window.scrollTo({ top: from + phase * distance, behavior: 'instant' });
        labels.add(document.querySelector('.stage [aria-current]')?.textContent);
        if (phase < 1) requestAnimationFrame(drive);
        else resolve();
      }
      requestAnimationFrame(drive);
    });
    gaps.sort((a, b) => a - b);
    return {
      distancePx: Math.round(distance),
      intervals: gaps.length,
      p95ms: +gaps[Math.floor(0.95 * gaps.length)].toFixed(1),
      over50ms: gaps.filter((t) => t > 50).length,
      chapters: [...labels],
    };
  });
  const finish = await read();
  await page.waitForTimeout(3500);
  const before = await page.evaluate(() => window.calls);
  await page.waitForTimeout(4000);
  const quiet = await page.evaluate((n) => window.calls - n, before);
  console.log(
    JSON.stringify({ ...profile, scrollTaskPercent: cost(start, finish), ...motion, quiet }),
  );
  assert.deepEqual(errors, []);
  assert.deepEqual(motion.chapters, ['01', '02', '03', '04']);
  assert.equal(quiet, 0);
  await page.close();
});
