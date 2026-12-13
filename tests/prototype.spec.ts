import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const scenes = ['iris', 'trace', 'formation'] as const;

async function view(page: Page, id: string) {
  await page.evaluate((hash) => {
    location.hash = hash;
  }, id);
  await expect(page.locator('#' + id)).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}

test.beforeEach(async ({ page }) => {
  const res = await page.goto('/');
  expect(res?.headers()['content-security-policy']).toContain("connect-src 'none'");
  expect(res?.headers()['x-frame-options']).toBe('DENY');
  await page.evaluate(() => document.fonts.ready);
});

test('fictional only, validation, pending, confirmation, withdrawal, duplicate and no submission', async ({
  page,
}) => {
  await page.locator('#iris .join').click();
  await expect(page.locator('#signup')).toBeVisible();
  const requests: string[] = [];
  page.on('request', (request) => {
    // Another local font weight may load when a new label appears.
    const url = new URL(request.url());
    if (
      request.resourceType() !== 'font' ||
      request.method() !== 'GET' ||
      url.origin !== new URL(page.url()).origin ||
      url.search
    ) {
      requests.push(request.url());
    }
  });
  const sample = page.locator('#sample'),
    opt = page.locator('#optin'),
    join = page.locator('#join');
  await expect(
    page.locator('input:not([type=checkbox]),textarea,[contenteditable],form'),
  ).toHaveCount(0);
  await join.click();
  await expect(sample).toBeFocused();
  await sample.selectOption('invalid');
  await join.click();
  await expect(page.getByRole('alert')).toContainText('complete');
  for (const fixture of ['demo', 'duplicate']) {
    await sample.selectOption(fixture);
    await expect(opt).not.toBeChecked();
    await join.click();
    await expect(opt).toBeFocused();
    await opt.check();
    await join.click();
    await expect(join).toBeDisabled();
    await expect(join).toHaveText('Joining…');
    await expect(page.locator('#state')).toHaveText('Check your inbox');
    await page.getByText('Simulate confirmation').click();
    await expect(page.locator('#state')).toHaveText('Subscription confirmed');
    await page.getByRole('button', { name: 'Unsubscribe' }).click();
    await expect(page.locator('#state')).toHaveText('Unsubscribed');
    await page.locator('#reset').click();
    await expect(sample).toBeFocused();
  }
  expect(requests).toEqual([]);
  expect(
    await page.evaluate(() => [localStorage.length, sessionStorage.length, document.cookie]),
  ).toEqual([0, 0, '']);
});

test('outage and quota fixtures recover with fresh consent', async ({ page }) => {
  await view(page, 'trace');
  await page.locator('#trace .join').click();
  for (const [fixture, message] of [
    ['outage', 'Waitlist unavailable'],
    ['quota', 'Daily limit reached'],
  ]) {
    await page.selectOption('#sample', fixture);
    await page.check('#optin');
    await page.click('#join');
    await expect(page.locator('#state')).toHaveText(message);
    await page.click('#action');
    await expect(page.locator('#sample')).toHaveValue('');
    await expect(page.locator('#optin')).not.toBeChecked();
  }
});

test('keyboard navigation, artwork controls and reduced motion', async ({ page }) => {
  const motion = page.locator('#motion');
  await expect(motion).toHaveAccessibleName('Play motion');
  await motion.press('Enter');
  await expect(motion).toHaveAccessibleName('Pause motion');
  await motion.press('Enter');
  await expect(motion).toHaveAccessibleName('Play motion');

  for (const id of scenes) {
    await page.locator('.review-link').press('Enter');
    const review = page.locator('#review');
    await expect(review).toBeVisible();
    await review.locator('a[href="#' + id + '"]').press('Enter');
    const scene = page.locator('#' + id);
    await expect(scene).toBeVisible();
    await expect(review).toBeHidden();
    const artwork = scene.locator('.art-button');
    await expect(artwork).toHaveAttribute('aria-pressed', 'false');
    await artwork.press('Enter');
    await expect(artwork).toHaveAttribute('aria-pressed', 'true');

    const join = scene.locator('.join');
    await join.press('Enter');
    await expect(page.locator('#signup')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#signup')).toBeHidden();
    await expect(join).toBeFocused();
  }
});

test('information panels dismiss and return keyboard focus', async ({ page }) => {
  for (const id of ['contact', 'privacy', 'security', 'legal']) {
    const button = page.locator('nav [data-panel=' + id + ']');
    await button.press('Enter');
    await expect(page.locator('dialog#' + id)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(button).toBeFocused();
  }
});

test('reflow, legible actions and fallback images', async ({ page }) => {
  for (const id of [...scenes, 'review']) {
    await view(page, id);
    const section = page.locator('#' + id);
    for (const [width, height] of [
      [320, 640],
      [390, 844],
      [768, 1024],
      [1024, 768],
      [1440, 900],
    ]) {
      await page.setViewportSize({ width, height });
      // A responsive source can change while the browser is still decoding its predecessor.
      await expect
        .poll(() =>
          section
            .locator('img')
            .evaluateAll(
              (images) =>
                images.length > 0 &&
                images.every((image) => (image as HTMLImageElement).naturalWidth > 0),
            ),
        )
        .toBe(true);
      const label = id + ' at ' + width;
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        label,
      ).toBeLessThanOrEqual(width);
      const actions = section.locator('.join, .art-button, .comparisons a');
      for (const action of await actions.all()) {
        await expect(action).toBeVisible();
        const box = await action.boundingBox();
        expect(box!.x, label).toBeGreaterThanOrEqual(-1);
        expect(box!.x + box!.width, label).toBeLessThanOrEqual(width + 1);
      }
    }
  }
});

for (const width of [390, 1440]) {
  test('axe WCAG A/AA at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    for (const id of ['review', ...scenes, 'signup']) {
      if (id === 'signup') {
        await page.locator('#formation .join').click();
        await page.selectOption('#sample', 'demo');
      } else {
        await view(page, id);
      }
      const result = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect
        .soft(
          result.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
          id,
        )
        .toEqual([]);
    }
  });
}

test('motion responds, pauses and cleans up on navigation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(page.locator('#motion')).toHaveAccessibleName('Pause motion');
  for (const id of scenes) {
    await view(page, id);
    const target = page.locator('#' + id + ' .art-button');
    await target.click();
    await expect(target).toHaveAttribute('aria-pressed', 'true');
    if (id !== 'iris') await expect(page.locator('#' + id + ' .rendered canvas')).toBeVisible();
    await page.locator('#motion').click();
    const renderSample = () =>
      page.locator('#' + id).evaluate((el) => {
        const canvas = el.querySelector('canvas');
        if (canvas) return canvas.toDataURL('image/png');
        return el.querySelector<HTMLElement>('.fibers')!.style.transform;
      });
    const paused = await renderSample();
    await page.evaluate(
      () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))),
    );
    expect((await renderSample()) === paused).toBeTruthy();
    await page.locator('#motion').click();
    await expect.poll(async () => (await renderSample()) !== paused).toBeTruthy();
    await view(page, 'review');
    await expect(page.locator('.rendered')).toHaveCount(0);
  }
});

test('static scenes survive without client script', async ({ browser, baseURL }) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  });
  try {
    const page = await context.newPage();
    for (const id of scenes) {
      await page.goto(baseURL + '/#' + id);
      const scene = page.locator('#' + id);
      await expect(scene.locator('h1')).toBeVisible();
      await expect(scene.locator('img')).toBeVisible();
      await expect(scene.locator('.art-button, .join').first()).toBeHidden();
      await expect(page.locator('header button')).toBeHidden();
      const contact = page.locator('.fallback a').first();
      await expect(contact).toBeVisible();
      await expect(contact).toHaveAttribute('href', 'mailto:contact@nebulavisory.com');
      expect(await contact.textContent()).toBe('contact@nebulavisory.com');
    }
  } finally {
    await context.close();
  }
});

test('closing a demo cancels its pending response and clears consent across scenes', async ({
  page,
}) => {
  await page.locator('#iris .join').click();
  await page.selectOption('#sample', 'demo');
  await page.check('#optin');
  await page.click('#join');
  await expect(page.locator('#join')).toBeDisabled();
  await page.keyboard.press('Escape');
  await view(page, 'trace');
  await page.locator('#trace .join').click();
  await expect(page.locator('#sample')).toHaveValue('');
  await expect(page.locator('#optin')).not.toBeChecked();
  await expect(page.locator('#join')).toBeEnabled();
  // Cross the previous simulation's 850 ms response boundary.
  await page.waitForTimeout(950);
  await expect(page.locator('#entry')).toBeVisible();
  await expect(page.locator('#result')).toBeHidden();
});
