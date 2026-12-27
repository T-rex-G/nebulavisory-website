// Compose a static 1200 × 630 identity card from the reviewed browser artwork.
// Start npm run review against the latest build first.
import { chromium } from '@playwright/test';
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    reducedMotion: 'reduce',
  });
  await page.goto('http://127.0.0.1:4326/');
  await page.evaluate(async () => {
    const edit = (s, styles) => Object.assign(document.querySelector(s).style, styles);
    for (const el of document.querySelectorAll(
      'nav,.focus-control,.tools,main p,.moves,.fast-contact,.menu',
    ))
      el.style.display = 'none';
    edit('.instrument', { width: '1610px' });
    edit('#overview', { minHeight: '630px', height: '630px', padding: '0' });
    edit('.bar', { justifyContent: 'center', border: 0, height: '128px' });
    edit('.brand', { fontSize: '34px' });
    edit('.hero-copy', { padding: '148px 0 0' });
    edit('h1', { fontSize: '95px', margin: '18px auto' });
    edit('.eyebrow', { fontSize: '14px' });
    edit('.limb', { marginTop: '58px' });
    await document.fonts.ready;
    await document.querySelector('.fibers').decode();
  });
  await page.screenshot({ path: 'public/share.jpg', quality: 93, type: 'jpeg' });
} finally {
  await browser.close();
}
