import { expect, test } from '@playwright/test';

test('skip the visual narrative, visit a relevant example and return by native history', async ({
  page,
}) => {
  await page.goto('/#research');
  const skip = page.getByRole('link', { name: 'Skip the story' });
  await skip.press('Enter');
  await expect(page).toHaveURL(/\/#approach$/);
  await expect(page.locator('#method')).toBeInViewport();
  await page.goto('/#applications');
  await expect(page.locator('#areas-title')).toBeInViewport();
  const cases = page.locator('.situations a');
  await expect(cases).toHaveCount(3);
  for (const [i, area] of ['software', 'infrastructure', 'agents'].entries()) {
    await expect(cases.nth(i)).toHaveAttribute('href', '/technology/#' + area);
  }
  await page.locator('#areas-title').focus();
  for (const link of await cases.all()) {
    await page.keyboard.press('Tab');
    await expect(link).toBeFocused();
  }
  await expect(cases.nth(2)).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/technology\/#agents$/);
  await expect(page.locator('#agents h3')).toBeInViewport();
  await page.goBack();
  await expect(page).toHaveURL(/\/#applications$/);
  await expect(cases.nth(2)).toBeInViewport();
  await page.locator('#access a[href="/contact/"]').press('Enter');
  await expect(page).toHaveURL(/\/contact\/$/);
});

test('an unavailable drawing surface keeps all descriptions and all chapter destinations', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.addInitScript(() => {
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', { value: () => null });
  });
  await page.goto('/#autonomy');
  await expect(page.locator('.stage')).toBeHidden();
  await expect(page.locator('#story').getByRole('img')).toHaveCount(4);
  await expect(page.locator('#autonomy .study')).toHaveCSS(
    'background-image',
    /study-2(-small)?\.webp/,
  );
  await page.locator('#autonomy .topic-link').click();
  await expect(page.locator('#autonomy details.topic')).toHaveJSProperty('open', true);
});

test('the canvas releases on simulated context loss and renders again on restoration', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const canvas = page.locator('.stage canvas');
  const chapter = page.locator('#defense');
  const scroll = () =>
    chapter.evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
  await scroll();
  await expect(canvas).toHaveAttribute('data-frame', '1');
  await canvas.dispatchEvent('contextlost');
  await expect(page.locator('.stage')).toBeHidden();
  await expect(page.locator('#story').getByRole('img')).toHaveCount(4);
  await expect(canvas).toHaveAttribute('width', '0');
  await canvas.dispatchEvent('contextrestored');
  await scroll();
  await expect(canvas).toHaveAttribute('data-frame', '1');
  await expect(page.locator('.stage [aria-current]')).toHaveAttribute('href', '#defense');
  await expect(page.locator('#story').getByRole('img')).toHaveCount(0);
});

test('phone Iris and primary action stay in place while local fonts load', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  let release!: () => void;
  const delay = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/*.woff2', async (route) => {
    await delay;
    await route.continue();
  });
  const positions = () =>
    page.evaluate(() =>
      ['.instrument', '.hero-copy .join'].map(
        (selector) => document.querySelector(selector)!.getBoundingClientRect().top,
      ),
    );
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.hero-copy .join')).toBeInViewport();
  await expect.poll(() => page.evaluate(() => document.fonts.status)).toBe('loading');
  const before = await positions();
  release();
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.fonts.check('500 1em Instrument'))).toBe(true);
  const after = await positions();
  for (const [i, top] of before.entries()) expect(Math.abs(after[i] - top)).toBeLessThan(2);
});

test('Technology holds its two title lines during font swap and on wide short screens', async ({
  page,
}) => {
  let release!: () => void;
  const delay = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/*.woff2', async (route) => {
    await delay;
    await route.continue();
  });
  const title = page.locator('.cover h1');
  const inspect = async () => {
    for (const [width, height] of [
      [1440, 900],
      [1920, 800],
      [3840, 1080],
    ]) {
      await page.setViewportSize({ width, height });
      const { lines, margin } = await title.evaluate((node) => {
        const range = document.createRange();
        range.selectNodeContents(node);
        return {
          lines:
            node.getBoundingClientRect().height / parseFloat(getComputedStyle(node).lineHeight),
          margin:
            document.querySelector('.path-study')!.getBoundingClientRect().left -
            range.getBoundingClientRect().right,
        };
      });
      expect(lines).toBeCloseTo(2, 1);
      expect(margin).toBeGreaterThan(0);
    }
  };
  await page.goto('/technology/', { waitUntil: 'domcontentloaded' });
  await expect(title).toBeVisible();
  try {
    await inspect();
  } finally {
    release();
  }
  await page.evaluate(() => document.fonts.ready);
  await inspect();
});
