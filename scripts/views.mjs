// Capture only compiled pages. Labels and layout come from the site itself.
import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const out = process.argv[2] || 'docs/horizon';
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const origin = 'http://127.0.0.1:4326';
try {
  for (const [name, width, height, dpr] of [
    ['phone', 390, 844, 2],
    ['tablet', 820, 1180, 1],
    ['desktop', 1440, 900, 1],
  ]) {
    const phone = name === 'phone';
    const p = await browser.newPage({
      viewport: { width, height },
      deviceScaleFactor: dpr,
      isMobile: phone,
      hasTouch: phone,
      reducedMotion: 'reduce',
    });
    const cdp = await p.context().newCDPSession(p);
    const go = async (path) => {
      const response = await p.goto(origin + path);
      assert.equal(response.status(), path === '/lost/' ? 404 : 200);
      await p.evaluate(() => document.fonts.ready);
    };
    // Keep the opening exactly viewport sized. Use full-width document clips for
    // long sections so an explanation, image and caption stay together on phone.
    const shot = async (key, section) => {
      await p.evaluate(async () => {
        await new Promise(requestAnimationFrame);
        await Promise.all(
          [...document.images]
            .filter(
              (i) =>
                i.getBoundingClientRect().top < innerHeight &&
                i.getBoundingClientRect().bottom > 0 &&
                i.offsetWidth,
            )
            .map((i) => i.decode()),
        );
        await new Promise(requestAnimationFrame);
      });
      let clip;
      if (phone && section) {
        const [y, bottom] = await p.locator(section).evaluate((node) => {
          const r = node.getBoundingClientRect();
          return [Math.ceil(scrollY + r.top), Math.floor(scrollY + r.bottom)];
        });
        const top = key === 'inspection' ? 0 : y;
        // Anchor the viewport there as well. Otherwise fixed controls can
        // be exposed inside the extended capture above the scroll origin.
        await p.evaluate(async (y) => {
          window.scrollTo({ top: y, behavior: 'instant' });
          await new Promise(requestAnimationFrame);
          await new Promise(requestAnimationFrame);
        }, top);
        clip = { x: 0, y: top, width, height: bottom - top, scale: 1 };
      }
      const { data } = await cdp.send('Page.captureScreenshot', {
        format: 'webp',
        quality: 91,
        captureBeyondViewport: !!clip,
        clip,
      });
      writeFileSync(join(out, name + '-' + key + '.webp'), Buffer.from(data, 'base64'));
    };
    const center = async (selector, fraction = 0.5) => {
      await p
        .locator(selector)
        .first()
        .evaluate((node, fraction) => {
          const r = node.getBoundingClientRect();
          window.scrollBy({
            top: r.top + (r.height - innerHeight) * fraction,
            behavior: 'instant',
          });
        }, fraction);
      await p.waitForTimeout(250);
    };
    await go('/');
    await shot('home');
    if (name === 'tablet') {
      await go('/research/');
      await shot('research');
      await p.close();
      continue;
    }
    await p.locator('.focus-control').click();
    await shot('focus');
    if (phone) {
      await p.locator('summary').first().tap();
      await shot('menu');
      await p.keyboard.press('Escape');
      for (const [name, id] of [
        ['source', 'adversarial'],
        ['hold', 'autonomy'],
        ['check', 'assurance'],
      ]) {
        await center('#' + id);
        await shot(name, '#' + id);
      }
      await center('#defense');
      await shot('still', '#defense');
    }
    await center('#approach');
    await shot('fold', '#approach');
    await center('.endmark', 1);
    await shot('footer', 'footer');
    for (const route of [
      'technology',
      'research',
      'company',
      'trust',
      'contact',
      'early-access',
      'lost',
    ]) {
      await go('/' + route + '/');
      if (phone || ['company', 'research', 'technology'].includes(route)) await shot(route);
      if (route === 'company') {
        await p.locator('.boundary').click();
        await p.locator('.layers button').nth(2).click();
        await center('.aperture', 0.26);
        await shot('inspection', '.exhibit');
      }
      if (route === 'technology') {
        await p.locator('.exclude').click();
        await p.locator('.print.filtered').waitFor();
        await shot('draft');
        await p.locator('.exclude').click();
        await p.locator('.pins button').nth(1).click();
        await p.locator('.build-options button').nth(1).click();
        await center('.atlas', 0.28);
        await shot('example', '.atlas');
      }
      if (route === 'research') {
        if (phone) {
          for (const id of ['adversarial', 'autonomy', 'assurance']) {
            await center('#' + id);
            await shot(id, '#' + id);
          }
        }
        await p.locator('#defense summary').click();
        await center('#defense', 0.32);
        await shot('method', '#defense');
      }
    }
    await p.close();
  }
} finally {
  await browser.close();
}
