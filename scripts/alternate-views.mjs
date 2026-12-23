// Review evidence only. Start npm run review separately.
import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
async function view(name, path, width, height, scripted, arrange) {
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    javaScriptEnabled: scripted,
    reducedMotion: 'reduce',
  });
  const scripts = [];
  page.on('request', (r) => {
    if (r.resourceType() === 'script') scripts.push(r.url());
  });
  try {
    const response = await page.goto('http://127.0.0.1:4326' + path);
    assert.equal(response.status(), 200);
    await page.evaluate(() => document.fonts.ready);
    const region = await arrange(page);
    if (!scripted) assert.deepEqual(scripts, []);
    await page.waitForTimeout(200);
    assert.ok((await page.evaluate(() => document.documentElement.scrollWidth)) <= width + 1);
    const cdp = await page.context().newCDPSession(page);
    const clip = region
      ? await region.evaluate((node) => {
          scrollTo({ top: 0, behavior: 'instant' });
          const box = node.getBoundingClientRect();
          return { x: 0, y: box.y, width: innerWidth, height: box.height, scale: 1 };
        })
      : undefined;
    const { data } = await cdp.send('Page.captureScreenshot', {
      format: 'webp',
      quality: 92,
      captureBeyondViewport: Boolean(clip),
      clip,
    });
    writeFileSync('docs/previews/' + name + '.webp', Buffer.from(data, 'base64'));
    console.log(name, width, height, clip?.height || height);
  } finally {
    await page.close();
  }
}
try {
  await view('company-static', '/company/', 390, 844, false, async (page) => {
    const details = page.locator('.explorer details');
    await details.locator('summary').tap();
    assert.equal(await details.locator('li:visible').count(), 4);
    assert.ok(await page.locator('.boundary').isHidden());
    return page.locator('.company');
  });
  await view('phone-reading', '/trust/', 320, 568, true, async (page) => {
    // Same narrow-screen paragraph enlargement as the reflow test. This
    // changes only the local audit document, not the site or browser settings.
    await page.locator('main p').evaluateAll((nodes) => {
      for (const node of nodes)
        node.style.fontSize = 2 * parseFloat(getComputedStyle(node).fontSize) + 'px';
    });
    return page.locator('#ethics');
  });
  await view('landscape-menu', '/', 568, 320, true, async (page) => {
    await page.locator('.menu summary').tap();
    const last = page.locator('.menu a:visible').last();
    await last.scrollIntoViewIfNeeded();
    assert.ok(await last.isVisible());
  });
} finally {
  await browser.close();
}
