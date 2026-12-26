// Local comparison only. Run with the review server open.
// Optional environment filters: ENGINES=chromium,webkit STUDIES=horizon CHECKS=layout,mobile,desktop,static,axe
import { createRequire } from 'node:module';
import { writeFileSync, renameSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { mkdtempSync } from 'node:fs';
const require = createRequire(import.meta.url);
const pw = require('playwright');
const { AxeBuilder } = require('@axe-core/playwright');
const { env } = process;
const engines = env.ENGINES?.split(',') ?? ['chromium', 'firefox', 'webkit'];
const studies = env.STUDIES?.split(',') ?? ['horizon', 'proof', 'current'];
const enabled = env.CHECKS?.split(',') ?? ['layout', 'mobile', 'desktop', 'static', 'axe'];
const site = 'http://127.0.0.1:4387';
const file = join(mkdtempSync(join(tmpdir(), 'nv-review-')), 'report.json');
const widths = [
  [320, 568],
  [375, 667],
  [390, 844],
  [430, 932],
  [667, 375],
  [844, 390],
  [768, 1024],
  [1024, 768],
  [1280, 720],
  [1440, 900],
  [2560, 1440],
  [3840, 2160],
];
const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const report = {
  utc: new Date().toISOString(),
  site,
  engines,
  studies,
  enabled,
  widths,
  tags,
  versions: {
    node: process.version,
    playwright: require('playwright/package.json').version,
    axe: require('axe-core/package.json').version,
  },
  checks: {},
  rows: [],
  failures: [],
  warnings: [],
};
const note = (msg) =>
  String(msg)
    .replace(/\x1b\[[0-9;]*m/g, '')
    .split('\n')[0]
    .slice(0, 160);
function save() {
  const byKind = Object.values(report.checks);
  report.total = {
    sessions: report.rows.length,
    assertions: byKind.reduce((a, c) => a + c.tests, 0),
    failures: report.failures.length,
    warnings: report.warnings.length,
    requests: report.rows.reduce((a, c) => a + c.gets, 0),
    axeRuns: report.rows.reduce((a, c) => a + (c.axe?.length ?? 0), 0),
  };
  writeFileSync(file + '.tmp', JSON.stringify(report, null, 2) + '\n');
  renameSync(file + '.tmp', file);
}
function record(key, name, ok, details) {
  const stat = (report.checks[name] ??= { tests: 0, failed: 0 });
  stat.tests++;
  if (!ok) {
    stat.failed++;
    report.failures.push({ key, name, details });
    console.error('FAIL', key, name, JSON.stringify(details || '').slice(0, 220));
  }
}
const settling = async (page) =>
  page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done())));
  });
// Read only document geometry and locally rendered controls. Ignore decorative overscan.
function boxAudit() {
  const root = document.documentElement,
    width = root.clientWidth;
  const selectors =
    'header .bar>a,header .bar>nav,header .directory>summary,.hero h1,.hero h1 span,.proposition,.hero a,.tune,#focus h2,.questions summary,#research h2,#company h2,footer a,footer h2';
  const visible = (el) =>
    el.getClientRects().length > 0 &&
    getComputedStyle(el).visibility !== 'hidden' &&
    !el.closest('details:not([open]) nav');
  const label = (el) => el.className || el.textContent.trim().slice(0, 22);
  const elements = [...document.querySelectorAll(selectors)].filter(visible);
  const bounds = (el) => el.getBoundingClientRect();
  const clipped = elements
    .filter((el) => bounds(el).left < -1 || bounds(el).right > width + 1)
    .map((el) => [label(el), Math.round(bounds(el).left), Math.round(bounds(el).right)]);
  const colliding = [];
  for (const sel of [
    'header .bar>a,header .bar>nav,header .directory>summary',
    '.hero .actions a,.hero .tune,.hero .down',
    '.base a',
  ]) {
    const items = [...document.querySelectorAll(sel)].filter(visible);
    items.forEach((a, i) =>
      items.slice(i + 1).forEach((b) => {
        const [aa, bb] = [bounds(a), bounds(b)];
        if (
          Math.min(aa.right, bb.right) - Math.max(aa.left, bb.left) > 1 &&
          Math.min(aa.bottom, bb.bottom) - Math.max(aa.top, bb.top) > 1
        )
          colliding.push(label(a) + ' / ' + label(b));
      }),
    );
  }
  const cta = document.querySelector('.hero a.action');
  const hero = cta && bounds(cta);
  const fonts = [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family);
  return {
    width: innerWidth,
    height: innerHeight,
    extra: Math.max(root.scrollWidth, document.body.scrollWidth) - width,
    clipped,
    colliding,
    cta: hero ? Math.round(hero.bottom) : null,
    fonts,
  };
}
async function run(browser, engine, study, mode) {
  console.log('running', engine, study, mode);
  const key = [engine, study, mode].join('/');
  const mobile = mode === 'mobile' || mode === 'static';
  const js = mode !== 'static';
  const moving = mode === 'desktop' || mode === 'mobile';
  const [width, height] = mobile ? [390, 844] : [1440, 900];
  const settings = {
    viewport: { width, height },
    javaScriptEnabled: js,
    hasTouch: mobile,
    reducedMotion: moving ? 'no-preference' : 'reduce',
  };
  if (mobile && engine !== 'firefox') settings.isMobile = true;
  const row = { key, gets: 0 };
  report.rows.push(row);
  const check = (name, ok, info) => record(key, name, ok, info);
  const errors = new Set(),
    blocked = new Set(),
    aborted = new Set(),
    statuses = new Set();
  let context;
  try {
    context = await browser.newContext(settings);
    const page = await context.newPage();
    page.setDefaultTimeout(3500);
    page.setDefaultNavigationTimeout(12000);
    await context.route('**/*', (route) => {
      const req = route.request(),
        url = new URL(req.url());
      if (url.origin !== site || req.method() !== 'GET' || url.search) {
        blocked.add(req.method() + ' ' + (url.origin !== site ? 'external' : url.pathname));
        return route.abort();
      }
      row.gets++;
      return route.continue();
    });
    page.on('websocket', () => blocked.add('websocket'));
    page.on('pageerror', (e) => errors.add(note(e)));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.add(note(m.text()));
    });
    page.on('response', (res) => {
      if (res.status() >= 400) statuses.add(res.status() + ' ' + new URL(res.url()).pathname);
    });
    page.on('requestfailed', (req) => {
      const reason = req.failure()?.errorText || 'unknown request failure';
      const item = note(reason) + ' ' + new URL(req.url()).pathname;
      if (/abort|cancel|NS_BINDING|NS_ERROR_NET_INTERRUPT/i.test(reason)) aborted.add(item);
      else errors.add(item);
    });
    const resp = await page.goto(site + '/' + study, { waitUntil: 'load' });
    check('status', resp?.status() === 200, resp?.status());
    const headers = resp.headers(),
      csp = headers['content-security-policy'] || '';
    const rules = csp.split(';').map((t) => t.trim());
    check(
      'restrictedPolicy',
      [
        'default-src',
        'connect-src',
        'form-action',
        'object-src',
        'frame-ancestors',
        'base-uri',
      ].every((d) => rules.includes(d + " 'none'")) &&
        ['script-src', 'style-src', 'img-src', 'font-src'].every((d) =>
          rules.includes(d + " 'self'"),
        ) &&
        headers['x-frame-options'] === 'DENY' &&
        headers['referrer-policy'] === 'no-referrer' &&
        headers['x-content-type-options'] === 'nosniff' &&
        headers['x-robots-tag'] === 'noindex, nofollow',
    );
    const l = (s) => page.locator(s),
      menu = l('details.directory'),
      summary = menu.locator('summary'),
      tune = l('button.tune');
    if (js) await settling(page);
    else await page.waitForTimeout(240);
    check(
      'branding',
      (await l('h1').textContent())?.replace(/\s+/g, ' ').trim() === 'See Beyond The Unseen' &&
        (await l('header .brand').textContent()).trim() === 'Nebulavisory',
    );
    const foot = await l('footer a[href^="mailto:"]').evaluateAll((els) =>
      els.map((e) => e.getAttribute('href')).sort(),
    );
    check(
      'contacts',
      foot.join(',') === 'mailto:contact@nebulavisory.com,mailto:security@nebulavisory.com',
      foot,
    );
    check(
      'noForms',
      (await l('form,input,textarea,select,iframe,[contenteditable],object,embed').count()) === 0,
    );
    const links = await l('a[href]').evaluateAll(
      (els) =>
        els.filter(
          (a) =>
            a.protocol !== 'mailto:' &&
            (a.origin !== location.origin ||
              a.search ||
              (a.hash && !document.getElementById(a.hash.slice(1)))),
        ).length,
    );
    check('links', links === 0, links);
    const geometry = async () => {
      const g = await page.evaluate(boxAudit);
      const size = g.width + 'x' + g.height;
      check('pageWidth', g.extra <= 1, { size, extra: g.extra });
      check('textBounds', !g.clipped.length, { size, clipped: g.clipped });
      check('controlsClear', !g.colliding.length, { size, collisions: g.colliding });
      check(
        'fonts',
        g.fonts.some((f) => /Instrument/i.test(f)) && g.fonts.some((f) => /Mono/i.test(f)),
        { size, fonts: g.fonts },
      );
      check('heroCTA', g.cta !== null && g.cta > 0, { size, cta: g.cta });
      if (g.cta > g.height + 1) (row.ctaBelowFold ??= []).push([size, g.cta]);
      return g;
    };
    const axe = async (state) => {
      if (!enabled.includes('axe')) return;
      const result = await new AxeBuilder({ page }).withTags(tags).analyze();
      const violations = result.violations.map((v) => ({
        id: v.id,
        count: v.nodes.length,
        targets: v.nodes.slice(0, 6).map((n) => n.target.join(' ')),
        sample: v.nodes[0]?.failureSummary?.slice(0, 240),
      }));
      const review = Object.fromEntries(result.incomplete.map((v) => [v.id, v.nodes.length]));
      (row.axe ??= []).push({ state, passes: result.passes.length, review });
      check('axe', !violations.length, { state, violations });
    };
    const isOpen = (locator) => locator.evaluate((el) => el.open);
    const toggle = async (locator, method) =>
      method === 'tap' ? locator.tap() : locator.press(method);
    const directory = async (method) => {
      await toggle(summary, method);
      check(
        'directoryOpen',
        (await isOpen(menu)) && (await menu.locator('a[href="/contact/"]').isVisible()),
        method,
      );
      const nav = await menu.locator('nav').evaluate((el) => {
        const b = el.getBoundingClientRect();
        return [
          Math.round(b.left),
          Math.round(b.right - innerWidth),
          el.scrollWidth - el.clientWidth,
        ];
      });
      check('directoryFits', nav[0] >= -1 && nav[1] <= 1 && nav[2] <= 1, nav);
      if (method === 'Enter' && js) {
        await page.keyboard.press('Tab');
        check(
          'directoryTab',
          await menu.evaluate((el) => el.querySelector('nav').contains(document.activeElement)),
        );
        await page.keyboard.press('Escape');
        check(
          'escapeFocus',
          !(await isOpen(menu)) && (await summary.evaluate((el) => el === document.activeElement)),
        );
      } else {
        if (mobile && js) {
          await page.waitForTimeout(310);
          await axe('directory');
        }
        await toggle(summary, method);
        check('directoryClose', !(await isOpen(menu)), method);
      }
    };
    const question = async (method) => {
      const items = l('#research details');
      check('researchCount', (await items.count()) === 3);
      const item = items.nth(1),
        summary = item.locator('summary'),
        body = item.locator('p');
      const before = await isOpen(item);
      for (let i = 0; i < 2; i++) {
        await toggle(summary, method);
        const expected = i === 0 ? !before : before;
        check(
          'researchToggle',
          (await isOpen(item)) === expected && (await body.isVisible()) === expected,
          { method, i },
        );
        if (i === 0 && js) await axe('research');
      }
    };
    if (mode === 'layout') {
      for (const [w, h] of widths) {
        await page.setViewportSize({ width: w, height: h });
        if (js) await settling(page);
        else await page.waitForTimeout(240);
        const g = await geometry();
        check('viewport', g.width === w && g.height === h, [w, h, g.width, g.height]);
        const motion = await page.evaluate(() => ({
          reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
          animations: document.getAnimations().filter((a) => a.playState === 'running').length,
        }));
        check('reducedCSS', motion.reduced && motion.animations === 0, motion);
      }
    } else if (!js) {
      await geometry();
      check(
        'fallback',
        !(await tune.isVisible()) &&
          (await l('.hero .action').isVisible()) &&
          (await l('footer .action').isVisible()) &&
          (await l('#research').isVisible()),
      );
      await directory('tap');
      await question('tap');
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.evaluate(() => scrollTo(0, 0));
      if (js) await settling(page);
      else await page.waitForTimeout(240);
      await geometry();
      await directory('Enter');
      await question('Enter');
    } else {
      // Let the normal introduction finish before checking final geometry.
      await page.waitForTimeout(1250);
      await geometry();
      check(
        'normalMotion',
        await page.evaluate(() => !matchMedia('(prefers-reduced-motion: reduce)').matches),
      );
      if (mobile) {
        row.maxTouchPoints = await page.evaluate(() => navigator.maxTouchPoints);
        await page.evaluate(() =>
          document.addEventListener('touchstart', () => (document.body.dataset.tap = 'seen'), {
            once: true,
          }),
        );
      }
      await directory(mobile ? 'tap' : 'Enter');
      if (mobile)
        check('touchstart', await page.evaluate(() => document.body.dataset.tap === 'seen'));
      check(
        'tuneReady',
        (await tune.isVisible()) && (await tune.getAttribute('aria-pressed')) === 'false',
      );
      for (const value of ['true', 'false']) {
        await toggle(tune, mobile ? 'tap' : 'Space');
        check('tuneState', (await tune.getAttribute('aria-pressed')) === value, value);
      }
      await question(mobile ? 'tap' : 'Space');
      await page.locator('.story').evaluate((e) => e.scrollIntoView());
      await page.waitForTimeout(180);
      for (const i of [1, 2, 0]) {
        const btn = l('.switches button').nth(i);
        await toggle(btn, mobile ? 'tap' : 'Space');
        await page.waitForTimeout(1100);
        const step = await l('.story').getAttribute('data-step');
        check('scrollStep', step === String(i), [i, step]);
      }
    }
    if (!js) {
      row.completed = true;
      return;
    }
    const state = await page.evaluate(async () => ({
      local: localStorage.length,
      session: sessionStorage.length,
      cookie: !!document.cookie,
      databases:
        typeof indexedDB.databases === 'function' ? (await indexedDB.databases()).length : null,
      caches: typeof caches === 'object' ? (await caches.keys()).length : null,
    }));
    state.cookies = (await context.cookies()).length;
    check(
      'emptyStorage',
      Object.values(state).every((n) => !n),
      state,
    );
    const unsupported = Object.keys(state).filter((k) => state[k] === null);
    if (unsupported.length) row.unsupported = unsupported;
    row.completed = true;
  } catch (e) {
    check('exception', false, note(e));
  } finally {
    check('localGETsOnly', !blocked.size, [...blocked]);
    check('noErrors', !errors.size && !statuses.size, [...errors, ...statuses].slice(0, 7));
    if (aborted.size) report.warnings.push({ key, aborted: [...aborted] });
    await context?.close().catch(() => {});
    save();
  }
}
for (const engine of engines) {
  let browser;
  try {
    const launch = engine === 'chromium' ? { args: ['--disable-lcd-text'] } : {};
    if (engine === 'chromium' && env.CHROMIUM_PATH && existsSync(env.CHROMIUM_PATH))
      launch.executablePath = env.CHROMIUM_PATH;
    browser = await pw[engine].launch(launch);
    report.versions[engine] = browser.version();
    for (const name of studies) {
      for (const mode of ['layout', 'static', 'mobile', 'desktop'].filter((n) =>
        enabled.includes(n),
      ))
        await run(browser, engine, name, mode);
      console.log(engine, name, report.total);
    }
  } catch (e) {
    record(engine, 'engine', false, note(e));
    save();
  } finally {
    await browser?.close().catch(() => {});
  }
}
report.complete = true;
save();
console.log('Result:', file, report.total);
if (report.failures.length) process.exitCode = 1;
