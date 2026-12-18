import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const layouts = [
  [320, 640],
  [390, 844],
  [768, 1024],
  [1024, 768],
  [1440, 900],
] as const;

test.beforeEach(async ({ page }) => {
  const response = await page.goto('/');
  expect(response?.ok()).toBeTruthy();
  const headers = response!.headers();
  for (const directive of ['default-src', 'connect-src', 'form-action', 'frame-ancestors']) {
    expect(headers['content-security-policy']).toContain(directive + " 'none'");
  }
  expect(headers['x-frame-options']).toBe('DENY');
  expect(headers['referrer-policy']).toBe('no-referrer');
  expect(headers['x-content-type-options']).toBe('nosniff');
  await page.evaluate(() => document.fonts.ready);
});

async function checkIdentity(page: Page) {
  await expect(page.locator('header .brand')).toContainText('Nebulavisory');
  await expect(page.locator('h1')).toHaveText('See Beyond The Unseen');
  await expect(page.locator('#overview h1')).toBeVisible();
  await expect(page.locator('header img[src$="mark.svg"]')).toBeVisible();
  await expect(page.locator('.hero-poster')).toHaveAttribute('src', '/art/nebula-aperture.webp');
  expect(
    await page.locator('.hero-poster').evaluate((image: HTMLImageElement) => image.naturalWidth),
  ).toBeGreaterThan(0);
}

test('identity, complete sections and responsive reflow', async ({ page }) => {
  await checkIdentity(page);
  for (const id of ['manifesto', 'capabilities', 'research', 'access']) {
    await expect(page.locator('#' + id)).toBeVisible();
  }
  await expect(page.locator('.capability-card')).toHaveCount(3);
  await expect(page.locator('.research-panel')).toHaveCount(4);
  for (const [width, height] of layouts) {
    await page.setViewportSize({ width, height });
    await page.evaluate(() => document.fonts.ready);
    const label = `${width} × ${height}`;
    expect(await page.evaluate(() => document.documentElement.scrollWidth), label).toBeLessThanOrEqual(width);
    const title = await page.locator('#overview h1').boundingBox();
    expect(title!.x, label).toBeGreaterThanOrEqual(-1);
    expect(title!.x + title!.width, label).toBeLessThanOrEqual(width + 1);
    for (const selector of ['#overview .button-light', '#motion']) {
      const action = page.locator(selector);
      if (await action.isVisible()) {
        const box = await action.boundingBox();
        expect(box!.x, label).toBeGreaterThanOrEqual(-1);
        expect(box!.x + box!.width, label).toBeLessThanOrEqual(width + 1);
      }
    }
  }
});

test('reduced motion keeps every chapter readable and disables the ambient control', async ({ page }) => {
  await expect(page.locator('#motion')).toBeDisabled();
  await expect(page.locator('#motion')).toHaveAccessibleName('Motion reduced by system');
  await expect(page.locator('[data-reveal]').first()).toHaveClass(/is-visible/);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.locator('#chapter-act').scrollIntoViewIfNeeded();
  await expect(page.locator('#chapter-act')).toBeVisible();
  await expect(page.locator('[data-research-current]')).toHaveText('04 / 04');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(1440);
});

test('desktop pin advances the research chamber and restores on preference change', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.reload({ waitUntil: 'networkidle' });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(500);
  const start = await page.locator('#research').evaluate((element) => element.getBoundingClientRect().top + scrollY);
  const firstChapter = page.locator('#chapter-observe');
  const before = await firstChapter.evaluate((element) => getComputedStyle(element).opacity);
  await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), start + 4500);
  await expect(page.locator('[data-research-current]')).toHaveText('04 / 04');
  const after = await firstChapter.evaluate((element) => getComputedStyle(element).opacity);
  expect(after).not.toBe(before);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('#motion')).toBeDisabled();
  await expect(page.locator('html')).not.toHaveClass(/lenis/);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(page.locator('#motion')).toBeEnabled();
  await expect(page.locator('html')).toHaveClass(/lenis/);
});

test('mobile disclosure, anchor navigation and dialog focus return', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const menuButton = page.locator('.menu-toggle');
  await menuButton.click();
  await expect(page.locator('#mobile-menu')).toBeVisible();
  await expect(menuButton).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(page.locator('#mobile-menu')).toBeHidden();
  await expect(menuButton).toBeFocused();
  await menuButton.click();
  await page.locator('#mobile-menu a[href="#research"]').click();
  await expect(page.locator('#mobile-menu')).toBeHidden();
  await expect(page).toHaveURL(/#research$/);

  for (const id of ['contact', 'privacy', 'security', 'legal']) {
    const trigger = page.locator(`footer [data-panel="${id}"]`);
    if (id === 'contact') {
      await page.locator('.menu-toggle').click();
      await page.locator(`#mobile-menu [data-panel="${id}"]`).click();
    } else {
      await trigger.click();
    }
    const dialog = page.locator('#' + id);
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAccessibleName(/\S/);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  }
});

test('fictional waitlist validates, completes and stores nothing', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (url.origin !== new URL(page.url()).origin || request.method() !== 'GET' || url.search) {
      requests.push(request.url());
    }
  });
  await page.locator('#overview [data-panel="signup"]').click();
  await expect(page.locator('#signup')).toBeVisible();
  await expect(page.locator('input:not([type="checkbox"]), textarea, form')).toHaveCount(0);
  const sample = page.locator('#sample');
  const consent = page.locator('#optin');
  const join = page.locator('#join');
  await join.click();
  await expect(sample).toBeFocused();
  await sample.selectOption('invalid');
  await join.click();
  await expect(page.getByRole('alert')).toContainText('complete');
  await sample.selectOption('demo');
  await join.click();
  await expect(consent).toBeFocused();
  await consent.check();
  await join.click();
  await expect(join).toBeDisabled();
  await expect(page.locator('#state')).toHaveText('Check your inbox');
  await page.getByRole('button', { name: 'Simulate confirmation' }).click();
  await expect(page.locator('#state')).toHaveText('Subscription confirmed');
  await page.getByRole('button', { name: 'Unsubscribe' }).click();
  await expect(page.locator('#state')).toHaveText('Unsubscribed');
  await page.locator('#reset').click();
  await expect(sample).toHaveValue('');
  expect(requests).toEqual([]);
  expect(await page.context().cookies()).toEqual([]);
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0]);
});

test('outage and quota fixtures recover without a real submission', async ({ page }) => {
  await page.locator('#access [data-panel="signup"]').click();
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

test('closing a pending simulation discards its response and consent', async ({ page }) => {
  await page.locator('#overview [data-panel="signup"]').click();
  await page.selectOption('#sample', 'demo');
  await page.check('#optin');
  await page.click('#join');
  await expect(page.locator('#join')).toBeDisabled();
  await page.keyboard.press('Escape');
  await page.locator('#access [data-panel="signup"]').click();
  await expect(page.locator('#sample')).toHaveValue('');
  await expect(page.locator('#optin')).not.toBeChecked();
  await page.waitForTimeout(950);
  await expect(page.locator('#entry')).toBeVisible();
  await expect(page.locator('#result')).toBeHidden();
});

test('WebGL failure retains the poster and readable content', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  await context.addInitScript(`
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      if (String(type).includes('webgl')) return null;
      return original.call(this, type, ...args);
    };
  `);
  const page = await context.newPage();
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(baseURL + '/', { waitUntil: 'networkidle' });
  await expect(page.locator('#aperture-canvas')).toHaveAttribute('data-webgl', 'unavailable');
  await expect(page.locator('#aperture-canvas')).toBeHidden();
  await expect(page.locator('.hero-poster')).toBeVisible();
  await expect(page.locator('h1')).toBeVisible();
  expect(errors).toEqual([]);
  await context.close();
});

test('axe WCAG A/AA scans pass on phone and desktop', async ({ page }) => {
  for (const [width, height] of [layouts[1], layouts[4]]) {
    await page.setViewportSize({ width, height });
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(result.violations.map((violation) => [violation.id, violation.nodes.map((node) => node.target)])).toEqual([]);
  }
  await page.locator('#overview [data-panel="signup"]').click();
  await page.selectOption('#sample', 'demo');
  const dialogResult = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(dialogResult.violations.map((violation) => violation.id)).toEqual([]);
});

test('no-JavaScript fallback preserves content and contact actions', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto(baseURL + '/');
  await checkIdentity(page);
  await expect(page.locator('.menu-toggle')).toBeHidden();
  await expect(page.locator('#motion')).toBeHidden();
  await expect(page.locator('[data-panel]:visible')).toHaveCount(0);
  await expect(page.locator('.no-script-only')).toBeVisible();
  await expect(page.locator('.noscript-fallback a[href^="mailto:"]')).toBeVisible();
  await context.close();
});
