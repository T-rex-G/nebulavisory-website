// Optional static layout review. Use with npm run review, separately from profiling.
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
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  const cdp = await page.context().newCDPSession(page);
  const issues = [];
  mkdirSync('docs/previews', { recursive: true });
  for (const route of routes) {
    await page.goto('http://127.0.0.1:4326' + route);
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
        if (nav.width && nav.left < box('.brand').right + 12) errors.push('crowded navigation');
        if (document.querySelector('.hero-copy')) {
          const tools = box('.tools');
          if (tools.bottom > innerHeight + 1 || tools.top < box('.hero-copy .join').bottom)
            errors.push('footer controls');
          if (box('.instrument').top < box('.bar').bottom - 1) errors.push('optical rim');
          const title = document.querySelector('h1');
          if (Math.round(box('h1').height / parseFloat(getComputedStyle(title).lineHeight)) !== 2)
            errors.push('tagline wrap');
        }
        if (document.querySelector('.custody')) {
          const ring = box('.boundary');
          const intro = box('.introduction');
          const hand = box('.hand img');
          // The uppermost contour starts 247 px down the 1024 px master.
          if (hand.top + hand.height * (247 / 1024) < ring.bottom + ring.width * 0.02) {
            errors.push('Insufficient clearance above the hand');
          }
          if (ring.width < 44 || (ring.left < intro.right && ring.top < intro.bottom)) {
            errors.push('Company artwork overlaps the introduction');
          }
        }
        return errors;
      });
      if (errors.length) issues.push({ route, size, errors });
      if ((route === '/' || route === '/company/') && openings.has(size)) {
        const label = route === '/' ? 'home' : 'company';
        await page.evaluate(async () => {
          // Let picture select a new responsive source before decoding on resize.
          await new Promise(requestAnimationFrame);
          await new Promise(requestAnimationFrame);
          await Promise.all([...document.images].map((image) => image.decode()));
          await new Promise(requestAnimationFrame);
          await new Promise(requestAnimationFrame);
        });
        const { data } = await cdp.send('Page.captureScreenshot', { format: 'webp', quality: 92 });
        writeFileSync('docs/previews/' + label + '-' + size + '.webp', Buffer.from(data, 'base64'));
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
