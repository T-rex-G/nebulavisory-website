// Run with npm run review, separately from profiling. Pass a directory for sample screenshots.
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const routes = [
  '/',
  '/technology/',
  '/research/',
  '/company/',
  '/trust/',
  '/contact/',
  '/early-access/',
  '/404.html',
];
const sizes = [
  '320x568',
  '340x640',
  '360x740',
  '375x667',
  '390x844',
  '430x932',
  '480x780',
  '540x720',
  '568x320',
  '580x570',
  '600x700',
  '620x800',
  // Effective viewports of the two 1280px laptops and 1440px desktop at 200% zoom.
  '640x360',
  '640x400',
  '720x450',
  '640x580',
  '670x615',
  '700x810',
  '720x760',
  '721x740',
  '728x928',
  '760x970',
  '761x1000',
  '768x1024',
  '820x1180',
  '844x390',
  '900x690',
  '920x740',
  '921x650',
  '930x540',
  '960x700',
  '1024x768',
  '1050x780',
  '1120x760',
  '1280x600',
  '1280x720',
  '1280x800',
  '1366x768',
  '1440x900',
  '1536x695',
  '1560x920',
  '1728x1117',
  '1920x800',
  '1920x1080',
  '2560x1440',
  '3440x1440',
  '3840x1080',
  '3840x2160',
];
const openings = new Set(['320x568', '600x700', '844x390', '1280x600', '2560x1440', '3840x2160']);
const evidence = process.argv[2];
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  const cdp = await page.context().newCDPSession(page);
  const issues = [];
  if (evidence) mkdirSync(evidence, { recursive: true });
  for (const route of routes) {
    const response = await page.goto('http://127.0.0.1:4326' + route);
    assert.equal(response.status(), route === '/404.html' ? 404 : 200, route);
    await page.evaluate(() => document.fonts.ready);
    for (const size of sizes) {
      const [width, height] = size.split('x').map(Number);
      await page.setViewportSize({ width, height });
      const errors = await page.evaluate(() => {
        const errors = [];
        const box = (selector) => document.querySelector(selector).getBoundingClientRect();
        if (document.documentElement.scrollWidth > innerWidth) errors.push('document overflow');
        const targets =
          'h1,h2,h3,.bar a,.mail a,.tools,.lead,footer a,main button,summary,.topic-link';
        for (const link of document.querySelectorAll(targets)) {
          if (!link.checkVisibility()) continue;
          const { left, right } = link.getBoundingClientRect();
          if (left < -4 || right > innerWidth + 4)
            errors.push(link.textContent.trim().slice(0, 35));
        }
        const nav = box('.wide');
        const contact = box('.fast-contact');
        if (
          contact.width &&
          (contact.left < box('.brand').right + 8 || box('.menu').left < contact.right + 6)
        )
          errors.push('crowded mobile navigation');
        const wordmark = document.createRange();
        wordmark.selectNodeContents(document.querySelector('.endmark'));
        const letters = wordmark.getBoundingClientRect();
        if (
          letters.left < 0 ||
          letters.right > innerWidth ||
          wordmark.getClientRects().length !== 1
        )
          errors.push('closing wordmark');
        if (nav.width && nav.left < box('.brand').right + 12) errors.push('crowded navigation');
        if (document.querySelector('.hero-copy')) {
          const tools = box('.tools');
          // Short landscape controls sit beside the copy rather than below it.
          const actions = box('.moves');
          if (
            tools.bottom > innerHeight + 1 ||
            (tools.top < actions.bottom && tools.left < actions.right)
          )
            errors.push('opening controls');
          if (actions.bottom > innerHeight + 1 || box('.hero-copy .join').width < 44)
            errors.push('primary action');
          if (box('.instrument').top < box('.bar').bottom - 1) errors.push('optical rim');
          const title = document.querySelector('h1');
          const line = parseFloat(getComputedStyle(title).lineHeight);
          const lines = Math.round(box('h1').height / line);
          const landscape = innerWidth > innerHeight;
          const compact = innerWidth <= 720 || (landscape && innerHeight <= 540);
          if (
            lines > 2 ||
            (!compact && lines !== 1) ||
            (compact && !landscape && lines !== 2) ||
            [...title.querySelectorAll('span')].some(
              (part) => part.getBoundingClientRect().height > line + 1,
            )
          )
            errors.push('tagline wrap');
        }
        if (document.querySelector('.custody')) {
          const ring = box('.boundary');
          const aperture = box('.aperture');
          const intro = box('.introduction');
          const hand = box('.hand img');
          // The uppermost contour starts 301 px down the 1024 px master.
          // In the 5:3 aperture the shell center is at 0.30 widths and the
          // projected closed sphere reaches 0.252 widths below that.
          const shell = aperture.top + aperture.width * 0.552;
          if (hand.top + hand.height * (301 / 1024) < shell + aperture.width * 0.02) {
            errors.push('Insufficient clearance above the hand');
          }
          if (ring.width < 44 || (ring.left < intro.right && ring.top < intro.bottom)) {
            errors.push('Company artwork overlaps the introduction');
          }
        }
        return errors;
      });
      if (errors.length) issues.push({ route, size, errors });
      if (evidence && (route === '/' || route === '/company/') && openings.has(size)) {
        const label = route === '/' ? 'home' : 'company';
        await page.evaluate(async () => {
          // Let picture select a new responsive source before decoding on resize.
          await new Promise(requestAnimationFrame);
          await new Promise(requestAnimationFrame);
          // An offscreen lazy image can wait indefinitely for scroll.
          await Promise.all(
            [...document.images]
              .filter(
                (image) =>
                  image.loading !== 'lazy' || image.getBoundingClientRect().top < innerHeight,
              )
              .map((image) => image.decode()),
          );
          await new Promise(requestAnimationFrame);
          await new Promise(requestAnimationFrame);
        });
        const { data } = await cdp.send('Page.captureScreenshot', { format: 'webp', quality: 92 });
        writeFileSync(evidence + '/' + label + '-' + size + '.webp', Buffer.from(data, 'base64'));
      }
    }
  }
  assert.deepEqual(issues, []);
  console.log(
    'Passed',
    sizes.length * routes.length,
    'viewport and route combinations in Chromium.',
  );
} finally {
  await browser.close();
}
