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
    for (const el of document.querySelectorAll('nav,.focus-control,.tools,main p,.join'))
      el.style.display = 'none';
    edit('.instrument', { width: '718px', left: '986px', top: '315px' });
    edit('#overview', { minHeight: '630px', height: '630px', padding: '0 64px' });
    edit('header', { padding: '0 64px' });
    edit('.bar', { border: '0', height: '140px' });
    edit('.brand', { fontSize: '34px' });
    edit('h1', { fontSize: '104px', margin: '23px 0 0 -5px' });
    edit('.eyebrow', { fontSize: '15px' });
    edit('.hero-copy', { marginTop: '22px' });
    const domain = document.createElement('p');
    domain.textContent = 'nebulavisory.com';
    Object.assign(domain.style, {
      position: 'absolute',
      left: '64px',
      bottom: '48px',
      color: '#bebebe',
      font: '500 20px Mono',
    });
    document.body.append(domain);
    await document.fonts.ready;
    await document.querySelector('.fibers').decode();
  });
  await page.screenshot({ path: 'public/share.jpg', quality: 93, type: 'jpeg' });
} finally {
  await browser.close();
}
