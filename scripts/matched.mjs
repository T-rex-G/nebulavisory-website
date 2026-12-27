// Both static servers run tests/serve.mjs on loopback, with only the port changed for Gate A.
// node scripts/matched.mjs > visits.jsonl     or     node scripts/matched.mjs --smoke
// node scripts/matched.mjs --report visits.jsonl > Comparison.md
import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { cpus, arch, availableParallelism } from 'node:os';
import { setTimeout as wait } from 'node:timers/promises';

const smoke = process.argv.includes('--smoke');
const widths = [
  [390, 844, 2],
  [1440, 900, 1],
];
const routes = [
  '/',
  '/company/',
  '/technology/',
  '/research/',
  '/trust/',
  '/contact/',
  '/early-access/',
  '/missing-test/',
];
const round = (n) => +n.toFixed(2);
const emit = (record) => console.log(JSON.stringify(record));
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();

// In-page instrumentation is confined to the benchmark context. Its independent
// monitor uses the original rAF, so the reported page callbacks exclude the probe.
function observe() {
  const raf = window.requestAnimationFrame.bind(window);
  let last, frame;
  const d = (window.probe = { raf, calls: 0, gaps: [], long: [], shifts: [], input: [], lcp: 0 });
  const sample = (t) => {
    if (last !== undefined) d.gaps.push(t - last);
    last = t;
    frame = raf(sample);
  };
  d.start = () => {
    last = undefined;
    d.gaps = [];
    frame = raf(sample);
  };
  d.stop = () => {
    cancelAnimationFrame(frame);
    return d.gaps;
  };
  window.requestAnimationFrame = (fn) =>
    raf((t) => {
      d.calls++;
      fn.call(window, t);
    });
  const watch = (type, fn) =>
    new PerformanceObserver((l) => l.getEntries().forEach(fn)).observe({ type, buffered: true });
  watch('longtask', (e) => d.long.push([e.startTime, e.duration]));
  watch('layout-shift', (e) => {
    if (!e.hadRecentInput) d.shifts.push(e.value);
  });
  watch('largest-contentful-paint', (e) => (d.lcp = e.startTime));
  document.addEventListener(
    'click',
    (e) => {
      if (e.target.closest('.toggle-core'))
        raf(() => d.input.push(performance.now() - e.timeStamp));
    },
    true,
  );
  document.addEventListener('DOMContentLoaded', () => {
    const button = document.querySelector('.boundary');
    if (!button) return;
    const check = () => {
      if (button.hidden) return;
      observer.disconnect();
      d.ready = performance.now();
      raf(() => (d.first = performance.now()));
    };
    const observer = new MutationObserver(check);
    observer.observe(button, { attributes: true, attributeFilter: ['hidden'] });
    check();
  });
}

function loadStats() {
  const [doc] = performance.getEntriesByType('navigation');
  const assets = performance
    .getEntriesByType('resource')
    .map((r) => [new URL(r.name).pathname, r.encodedBodySize]);
  const { ready, first, lcp, shifts } = window.probe;
  return {
    bodyBytes: doc.encodedBodySize + assets.reduce((sum, [, size]) => sum + size, 0),
    visuals: assets.filter(([key]) => /\.(webp|jpg|svg|avif|png)$/.test(key)),
    domMs: Math.round(doc.domInteractive),
    fcpMs: performance.getEntriesByName('first-contentful-paint')[0]?.startTime,
    lcpMs: lcp,
    cls: +shifts.reduce((a, b) => a + b, 0).toFixed(5),
    sphereReadyMs: Math.round(ready) || undefined,
    sphereNextRafMs: Math.round(first) || undefined,
    cores: navigator.hardwareConcurrency,
  };
}

// Same six-second traversal and landing point as scroll-profile.mjs, with a
// private sampler to separate the driver from the visitor's own callbacks.
async function drive() {
  const rect = document.querySelector('#assurance').getBoundingClientRect();
  const rail = document.querySelector('.stage').getBoundingClientRect();
  const start = scrollY;
  const delta =
    rect.top + rect.height / 2 - (innerHeight + (innerWidth < 721 ? rail.height : 0)) / 2;
  const chapters = new Set();
  await new Promise((resolve) => {
    let t0;
    const advance = (t) => {
      t0 ??= t;
      const phase = Math.min(1, (t - t0) / 6000);
      window.scrollTo({ top: start + phase * delta, behavior: 'instant' });
      const label = document.querySelector('.stage [aria-current]')?.textContent;
      if (label) chapters.add(label.trim());
      if (phase < 1) window.probe.raf(advance);
      else resolve();
    };
    window.probe.raf(advance);
  });
  const canvas = document.querySelector('.stage canvas');
  return {
    chapters: [...chapters],
    distancePx: Math.round(delta),
    renderer: canvas.dataset.renderer ?? 'canvas2d',
    raster: [canvas.width, canvas.height],
  };
}

async function drag(page, session, touch) {
  const box = await page.locator('.boundary').boundingBox();
  const x = (k) => box.x + box.width * (0.35 + (0.3 * k) / 20),
    y = box.y + box.height / 2;
  const send = (type, k) =>
    session.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: type === 'touchEnd' ? [] : [{ x: x(k), y }],
    });
  if (touch) await send('touchStart', 0);
  else {
    await page.mouse.move(x(0), y);
    await page.mouse.down();
  }
  const t = performance.now();
  for (let k = 1; k <= 20; k++) {
    await wait(Math.max(0, t + 25 * k - performance.now()));
    if (touch) await send('touchMove', k);
    else await page.mouse.move(x(k), y);
  }
  if (touch) await send('touchEnd');
  else await page.mouse.up();
}

function cadence(intervals) {
  const gaps = intervals.toSorted((a, b) => a - b);
  return {
    p95: round(gaps[Math.ceil(0.95 * gaps.length) - 1] ?? 0),
    max: round(gaps.at(-1) ?? 0),
    over50: gaps.filter((n) => n > 50).length,
  };
}

async function measure(browser, tracer, { build, run, width, height, dpr }, route) {
  const home = route === '/',
    company = route === '/company/',
    touch = dpr === 2;
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: dpr,
    isMobile: touch,
    hasTouch: touch,
    reducedMotion: 'no-preference',
  });
  const origin = 'http://127.0.0.1:' + (build === 'GateA' ? 4342 : 4326);
  const faults = [];
  page.on('pageerror', (e) => faults.push(e.message));
  page.on('request', (r) => {
    if (new URL(r.url()).origin !== origin) faults.push('unexpected origin');
  });
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Performance.enable');
  await page.addInitScript(observe);
  const data = { build, run, width, height, dpr, route };
  const displayed = [];
  const collect = ({ value }) => {
    for (const e of value) if (e.name === 'Display::FrameDisplayed') displayed.push(e.ts / 1e6);
  };
  tracer.on('Tracing.dataCollected', collect);
  const windows = [];
  async function read() {
    const calls = await page.evaluate(() => window.probe.calls);
    const { metrics } = await cdp.send('Performance.getMetrics');
    return { ...Object.fromEntries(metrics.map((m) => [m.name, m.value])), calls };
  }
  function record(name, a, b, gaps) {
    const elapsed = b.Timestamp - a.Timestamp,
      task = b.TaskDuration - a.TaskDuration;
    const stats = (data[name] = {
      ms: Math.round(1000 * elapsed),
      taskMs: round(1000 * task),
      taskPct: round((100 * task) / elapsed),
      calls: b.calls - a.calls,
      heapMiB: round(b.JSHeapUsedSize / 1048576),
    });
    if (gaps) stats.raf = { count: gaps.length, ...cadence(gaps) };
    windows.push({ a, b, stats });
  }
  async function phase(name, action, active = true) {
    if (active) await page.evaluate(() => window.probe.start());
    const a = await read();
    await action();
    const b = await read();
    const gaps = active ? await page.evaluate(() => window.probe.stop()) : null;
    record(name, a, b, gaps);
  }
  try {
    const done = new Promise((resolve) => tracer.once('Tracing.tracingComplete', resolve));
    await tracer.send('Tracing.start', {
      categories: '-*,disabled-by-default-display.framedisplayed',
      transferMode: 'ReportEvents',
    });
    const before = await cdp.send('Performance.getMetrics');
    const initial = Object.fromEntries(before.metrics.map(({ name, value }) => [name, value]));
    const response = await page.goto(origin + route);
    assert.equal(response.status(), route === '/missing-test/' ? 404 : 200);
    await page.evaluate(() => document.fonts.ready);
    const start = await read();
    record('navigation', { ...initial, calls: 0 }, start);
    if (home) {
      await phase('intro', () => wait(6000));
      await page.locator('#motion[aria-label="Replay motion"]').waitFor();
      record('playback', start, await read());
      Object.assign(data, await page.evaluate(loadStats));
      await phase('entry', async () => {
        await page.evaluate(() =>
          document.querySelector('#research').scrollIntoView({ behavior: 'instant' }),
        );
        await wait(750);
      });
      await phase('scroll', async () => Object.assign(data, await page.evaluate(drive)));
      assert.deepEqual(data.chapters, ['01', '02', '03', '04']);
      await wait(2600);
      await phase('settled', () => wait(1600), false);
      const end = await page.evaluate(loadStats);
      data.deferredBytes = end.bodyBytes - data.bodyBytes;
      data.additionalArt = end.visuals.filter(([p]) => !data.visuals.some(([k]) => k === p));
    } else if (company) {
      const sphere = page.locator('.boundary');
      const toggle = page.locator('.toggle-core');
      const activate = () => (touch ? toggle.tap() : toggle.click());
      await sphere.waitFor({ state: 'visible' });
      await phase('startup', () => wait(3350));
      await phase('settled', () => wait(600), false);
      Object.assign(data, await page.evaluate(loadStats));
      assert.ok(data.sphereNextRafMs);
      await phase('open', async () => {
        await activate();
        await wait(1850);
      });
      assert.equal(await sphere.getAttribute('aria-pressed'), 'true');
      await phase('drag', async () => {
        await drag(page, cdp, touch);
        await wait(1250);
      });
      assert.equal(await sphere.getAttribute('aria-pressed'), 'true');
      await phase('close', async () => {
        await activate();
        await wait(1400);
      });
      assert.equal(await sphere.getAttribute('aria-pressed'), 'false');
      data.raster = await sphere.locator('canvas').evaluate((c) => [c.width, c.height]);
    } else {
      await wait(550);
      Object.assign(data, await page.evaluate(loadStats));
    }
    if (home || company) {
      await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
      await wait(home ? 2300 : 350);
      assert.ok(
        await page
          .locator(home ? '.stage' : '.boundary')
          .evaluate((el) => el.getBoundingClientRect().bottom <= 0),
      );
      await phase('away', () => wait(1000), false);
      await cdp.send('HeapProfiler.collectGarbage');
      data.afterGCMiB = round((await read()).JSHeapUsedSize / 1048576);
    }
    await tracer.send('Tracing.end');
    await done;
    const { long, input, hidden } = await page.evaluate(() => ({
      long: window.probe.long,
      input: window.probe.input,
      hidden: document.hidden,
    }));
    data.longTasks = long.map(([at, ms]) => [Math.round(at), ms]);
    if (company) {
      assert.equal(input.length, 2);
      data.clickToRafMs = input.map(round);
    }
    for (const { a, b, stats } of windows) {
      const times = displayed
        .filter((t) => t >= a.Timestamp && t < b.Timestamp)
        .sort((x, y) => x - y);
      const gaps = times.slice(1).map((t, i) => 1000 * (t - times[i]));
      stats.display = { count: times.length, ...cadence(gaps) };
      stats.longMs = long
        .filter(
          ([t]) =>
            t >= (a.Timestamp - start.NavigationStart) * 1000 &&
            t < (b.Timestamp - start.NavigationStart) * 1000,
        )
        .map(([, duration]) => duration);
    }
    emit(data);
    assert.ok(!hidden && data.lcpMs > 0);
    assert.deepEqual(faults, []);
    if (home || company) {
      assert.equal(data.settled.calls, 0);
      assert.equal(data.away.calls, 0);
      assert.ok(data[home ? 'scroll' : 'drag'].display.count > 0);
    }
  } finally {
    tracer.off('Tracing.dataCollected', collect);
    await page.close();
  }
}

async function main() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const tracer = await browser.newBrowserCDPSession();
    const { gpu } = await tracer.send('SystemInfo.getInfo');
    emit({
      utc: new Date().toISOString(),
      node: process.version,
      browser: browser.version(),
      cpu: cpus()[0].model,
      arch: arch(),
      parallelism: availableParallelism(),
      quota: existsSync('/sys/fs/cgroup/cpu.max')
        ? readFileSync('/sys/fs/cgroup/cpu.max', 'utf8').trim()
        : undefined,
      renderer: gpu.devices[0].deviceString,
      os: existsSync('/etc/os-release')
        ? readFileSync('/etc/os-release', 'utf8').match(/^PRETTY_NAME="([^"]+)"/m)?.[1]
        : process.platform,
      GateA: 'e591226a955062eccdf7e0962945f6cee0a9ccaf',
      Horizon: git('rev-parse', 'HEAD'),
      dirty: !!git(
        'status',
        '--porcelain',
        '--',
        'src',
        'public',
        'astro.config.mjs',
        'package-lock.json',
      ),
      smoke,
      network: 'Loopback, no compression or throttling. Fresh context per route.',
    });
    const order = ['GateA', 'Horizon'];
    for (let run = 1; run <= (smoke ? 1 : 3); run++) {
      for (const [width, height, dpr] of widths) {
        for (const build of order) {
          if (smoke && (build === 'GateA') !== (width === 1440)) continue;
          for (const route of routes)
            await measure(browser, tracer, { build, run, width, height, dpr }, route);
        }
      }
      order.reverse();
    }
  } finally {
    await browser.close();
  }
}
if (!process.argv.includes('--report')) await main();
else report(readFileSync(process.argv[3], 'utf8').trim().split('\n').map(JSON.parse));

function report([meta, ...rows]) {
  const builds = ['GateA', 'Horizon'];
  assert.ok(!meta.smoke && !meta.dirty);
  assert.equal(rows.length, 3 * routes.length * builds.length * widths.length);
  const print = console.log;
  const range = (numbers, digits = 0) => {
    const [lo, mid, hi] = numbers.toSorted((a, b) => a - b).map((n) => n.toFixed(digits));
    return lo === hi ? mid : mid + ' (' + lo + '–' + hi + ')';
  };
  const group = (route, width, build) => {
    const samples = rows.filter((d) => d.route === route && d.width === width && d.build === build);
    assert.deepEqual(
      samples.map((s) => s.run),
      [1, 2, 3],
    );
    return samples;
  };
  print('# Matched loopback measurements\n');
  print(
    'Three cold contexts per document, size and build. Group order A/B, B/A, A/B. Cells give median (minimum–maximum) unless stated. Equal rounded values appear once. 390 × 844 at DPR 2 with touch emulation and 1440 × 900 at DPR 1 with mouse input.\n',
  );
  print(
    'A is Gate A at \u0060' +
      meta.GateA +
      '\u0060. B is Horizon at \u0060' +
      meta.Horizon +
      '\u0060. Chromium ' +
      meta.browser +
      ', ' +
      meta.cpu +
      ', ' +
      meta.arch +
      ', ' +
      meta.os +
      ', CPU quota in microseconds ' +
      meta.quota +
      '. ' +
      meta.renderer +
      '. ' +
      meta.network +
      '\n',
  );
  print(
    'In two clean checkouts use npm ci --ignore-scripts and npm run build. Run node tests/serve.mjs for B. Use the same server with port 4326 replaced by 4342 for A. In B with CHROMIUM_PATH set, run the commands below on a quiet host.\n',
  );
  print(
    '~~~sh\nnode scripts/matched.mjs > visits.jsonl\nnode scripts/matched.mjs --report visits.jsonl > Comparison.md\n~~~\n',
  );
  print(
    'The raw log records individual visits, including motion enabled by default, the active rendering path, image sizes, per-phase counters and long task timings. Headless Chromium uses default CPU speed. Fresh contexts can still share host and browser process caches. These small samples support a design comparison only.\n',
  );
  print('## First view\n');
  print(
    'Body includes the document and resource bodies, excluding headers. Visual KiB totals image file bodies. Nav spans the navigation request through load and font readiness. LCP and unexpected layout shifts cover the observed opening window only. Reading pages have 550 ms of observation after font readiness.\n',
  );
  print('| Route | px | Build | Body KiB | Visual KiB | Nav ms | LCP ms | Max shift sum |');
  print('|---|---|---|---|---|---|---|---|');
  for (const route of routes)
    for (const [width] of widths)
      for (const [i, build] of builds.entries()) {
        const rows = group(route, width, build);
        print(
          '| ' +
            [
              route.startsWith('/missing') ? '404' : route,
              width,
              i ? 'B' : 'A',
              range(rows.map((r) => r.bodyBytes / 1024)),
              range(rows.map((r) => r.visuals.reduce((n, [, size]) => n + size, 0) / 1024)),
              range(rows.map((r) => r.navigation.ms)),
              range(rows.map((r) => r.lcpMs)),
              Math.max(...rows.map((r) => r.cls)),
            ].join(' | ') +
            ' |',
        );
      }
  for (const [i, build] of builds.entries()) {
    const samples = rows.filter((s) => s.build === build);
    const long = samples
      .flatMap((s) =>
        s.longTasks.map(([at, ms]) => ({ route: s.route, run: s.run, width: s.width, at, ms })),
      )
      .sort((a, b) => b.ms - a.ms);
    if (long.length) {
      const t = long[0];
      print(
        '\n' +
          (i ? 'B' : 'A') +
          ' had ' +
          long.length +
          ' long tasks across all windows. Largest observed task was ' +
          t.ms +
          ' ms on ' +
          t.route +
          ' at ' +
          t.width +
          ' px in run ' +
          t.run +
          ', starting ' +
          t.at +
          ' ms after navigation.',
      );
    }
  }
  print('\n## Work and frame cadence\n');
  print(
    'Home intro samples the first six seconds after readiness. Playback also covers the natural end of each opening. Entry jumps to the premise and includes 750 ms of setup. Scroll then drives all four chapters over six seconds. Company startup observes 3.35 s after controls appear. Opening, 20-step rotation and reassembly include settling time.\n',
  );
  print(
    'Task share uses renderer main-thread tasks divided by elapsed time. Display counts use headless Chromium Display::FrameDisplayed trace events. Callback gaps use independent animation requests. These are browser measurements. Hardware screen presentation, energy and GPU memory remain unmeasured. Gaps include deliberate holds. Long tasks give count and largest duration across three visits.\n',
  );
  print(
    '| px | Build | Phase | Duration ms | Task ms | Task % | Display count | Display p95 ms | Callback p95 ms | Callback gaps >50 ms | Long tasks · max ms |',
  );
  print('|---|---|---|---|---|---|---|---|---|---|---|');
  for (const route of ['/', '/company/'])
    for (const [width] of widths)
      for (const phase of route === '/'
        ? ['intro', 'playback', 'entry', 'scroll']
        : ['startup', 'open', 'drag', 'close'])
        for (const [i, build] of builds.entries()) {
          const samples = group(route, width, build).map((r) => r[phase]);
          const long = samples.flatMap((p) => p.longMs);
          print(
            '| ' +
              [
                width,
                i ? 'B' : 'A',
                phase,
                range(samples.map((p) => p.ms)),
                range(samples.map((p) => p.taskMs)),
                range(
                  samples.map((p) => p.taskPct),
                  1,
                ),
                range(samples.map((p) => p.display.count)),
                range(
                  samples.map((p) => p.display.p95),
                  1,
                ),
                ...['p95', 'over50'].map((key) =>
                  samples.every((p) => p.raf)
                    ? range(
                        samples.map((p) => p.raf[key]),
                        key === 'p95' ? 1 : 0,
                      )
                    : '—',
                ),
                long.length ? long.length + ' · ' + Math.max(...long) : '0',
              ].join(' | ') +
              ' |',
          );
        }
  print('\n## Recovery and input\n');
  print(
    'Company click times span input event to next animation opportunity, in open / close order. Home extra measures any additional bytes through the last chapter. The two idle counts sum page callbacks over settled and offscreen windows respectively. Home samples 1.6 s after a 2.6 s settle and Company samples 600 ms after startup. Both sample one second away. Heap is renderer JS usage after explicit garbage collection.\n',
  );
  print(
    '| Route | px | Build | Path · canvas px | Home extra KiB | Sphere first callback ms | Click ms | Calls rest / away | JS heap MiB |',
  );
  print('|---|---|---|---|---|---|---|---|---|');
  for (const route of ['/', '/company/'])
    for (const [width] of widths)
      for (const [i, build] of builds.entries()) {
        const samples = group(route, width, build),
          home = route === '/';
        print(
          '| ' +
            [
              route,
              width,
              i ? 'B' : 'A',
              [
                ...new Set(
                  samples.map((p) => (p.renderer ?? 'canvas2d') + ' · ' + p.raster.join('×')),
                ),
              ].join(', '),
              home ? range(samples.map((p) => p.deferredBytes / 1024)) : '—',
              home ? '—' : range(samples.map((p) => p.sphereNextRafMs)),
              home
                ? '—'
                : [0, 1].map((k) => range(samples.map((p) => p.clickToRafMs[k]))).join(' / '),
              ['settled', 'away']
                .map((k) => samples.reduce((n, s) => n + s[k].calls, 0))
                .join(' / '),
              range(
                samples.map((p) => p.afterGCMiB),
                1,
              ),
            ].join(' | ') +
            ' |',
        );
      }
}
