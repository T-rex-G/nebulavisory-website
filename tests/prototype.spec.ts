import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const tagline = 'See Beyond The Unseen';
const signup = '.join[data-panel="signup"]';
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
  await expect(page.locator('header')).toContainText('Nebulavisory');
  await expect(page.locator('h1')).toHaveCount(1);
  const heading = page.locator('main #overview h1');
  await expect(heading).toBeVisible();
  await expect(heading).toHaveText(tagline);
  await expect(page.locator('header img[src$="mark.svg"]')).toBeVisible();
}

test('official identity and neutral artwork on phone and desktop', async ({
  page,
  browserName,
}) => {
  await checkIdentity(page);
  await expect(page.locator('#overview ' + signup)).toBeVisible();
  await expect(page.locator(signup)).toHaveCount(2);
  await expect(page.locator('#research details > summary')).toHaveCount(3);

  // Sample a composited PNG, including pixels painted by artwork and gradients.
  // Run once per size in Chromium to avoid platform differences in font rasterization.
  if (browserName !== 'chromium') return;
  for (const [width, height] of [layouts[1], layouts[4]]) {
    await page.setViewportSize({ width, height });
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        [...document.images].filter((img) => img.loading !== 'lazy').map((img) => img.decode()),
      );
    });
    const png = await page.screenshot({ fullPage: true, caret: 'initial' });
    const tint = await page.evaluate(async (encoded) => {
      const bytes = Uint8Array.from(atob(encoded), (char) => char.charCodeAt(0));
      const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
      const canvas = document.createElement('canvas');
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(bitmap, 0, 0);
      bitmap.close();
      const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < data.length; i += 4) {
        const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
        if (Math.max(r, g, b) - Math.min(r, g, b) > 4) {
          return { x: (i / 4) % canvas.width, y: Math.floor(i / 4 / canvas.width), r, g, b };
        }
      }
      return null;
    }, png.toString('base64'));
    expect(tint, 'First tinted pixel at ' + width + 'px').toBeNull();
  }
});

test('fictional inputs, consent, pending, confirmation, withdrawal and repeat without submission', async ({
  page,
}) => {
  await page.locator('#overview ' + signup).click();
  await expect(page.locator('#signup')).toBeVisible();
  const requests: string[] = [];
  page.on('request', (request) => {
    // A new label can require a local font while the panel is open.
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
    page.locator('input:not([type=checkbox]):not([type=range]),textarea,[contenteditable],form'),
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
  expect(await page.context().cookies()).toEqual([]);
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0]);
});

test('outage and quota fixtures recover with fresh consent', async ({ page }) => {
  await page.locator(signup).last().click();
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

test('keyboard controls motion, disclosures and both registration triggers', async ({ page }) => {
  const motion = page.locator('#motion');
  await expect(motion).toHaveAccessibleName('Play motion');
  await motion.press('Enter');
  await expect(motion).toHaveAccessibleName('Pause motion');
  await motion.press('Space');
  await expect(motion).toHaveAccessibleName('Play motion');

  for (const detail of await page.locator('#research details').all()) {
    const summary = detail.locator('summary');
    const open = await detail.evaluate((node) => node.hasAttribute('open'));
    await summary.press('Enter');
    await expect(detail).toHaveJSProperty('open', !open);
    await expect(summary).toBeFocused();
    await summary.press('Space');
    await expect(detail).toHaveJSProperty('open', open);
  }
  for (const join of await page.locator(signup).all()) {
    await join.press('Enter');
    await expect(page.locator('#signup')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#signup')).toBeHidden();
    await expect(join).toBeFocused();
  }
});

test('information dialogs dismiss and return focus to their trigger', async ({ page }) => {
  for (const id of ['contact', 'privacy', 'security', 'legal']) {
    const landmark = id === 'contact' ? 'header' : 'footer';
    const button = page.locator(landmark + ' [data-panel=' + id + ']');
    const dialog = page.locator('dialog#' + id);
    await expect(button).toBeVisible();
    await button.press('Enter');
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAccessibleName(/\S/);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(button).toBeFocused();
  }
});

test('reflow and action placement across narrow, tablet and wide layouts', async ({ page }) => {
  for (const [width, height] of layouts) {
    await page.setViewportSize({ width, height });
    await page.evaluate(() => document.fonts.ready);
    const label = width + ' × ' + height;
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
      label,
    ).toBeLessThanOrEqual(width);
    const actions = page.locator(
      'header [data-panel=contact], #motion, .join, #research summary, footer [data-panel]',
    );
    for (const action of await actions.all()) {
      await expect(action).toBeVisible();
      const box = await action.boundingBox();
      expect(box!.x, label).toBeGreaterThanOrEqual(-1);
      expect(box!.x + box!.width, label).toBeLessThanOrEqual(width + 1);
    }
  }
});

for (const [width, height] of [layouts[1], layouts[4]]) {
  test('axe WCAG A/AA at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height });
    for (const id of ['overview', 'research', 'signup']) {
      if (id === 'research') {
        const detail = page.locator('#research details').last();
        if ((await detail.getAttribute('open')) === null) await detail.locator('summary').click();
        await expect(detail).toHaveJSProperty('open', true);
      } else if (id === 'signup') {
        await page.locator(signup).last().click();
        await page.selectOption('#sample', 'demo');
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

test('static identity, research and contact links work without client script', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  });
  try {
    const page = await context.newPage();
    await page.goto(baseURL + '/');
    await checkIdentity(page);
    await expect(page.locator('#research details > summary')).toHaveCount(3);
    const detail = page.locator('#research details').last();
    await expect(detail).not.toHaveAttribute('open');
    await detail.locator('summary').click();
    await expect(detail).toHaveAttribute('open');
    await expect(detail.locator('p')).toBeVisible();
    await expect(page.locator('[data-panel]:visible, #motion:visible')).toHaveCount(0);
    for (const local of ['contact', 'security']) {
      const email = local + '@nebulavisory.com';
      await expect(page.locator('.fallback a[href="mailto:' + email + '"]')).toBeVisible();
    }
  } finally {
    await context.close();
  }
});

test('closing a demo cancels its pending response and clears consent before reopening', async ({
  page,
}) => {
  await page.locator('#overview ' + signup).click();
  await page.selectOption('#sample', 'demo');
  await page.check('#optin');
  await page.click('#join');
  await expect(page.locator('#join')).toBeDisabled();
  await page.keyboard.press('Escape');
  await page.locator(signup).last().click();
  await expect(page.locator('#sample')).toHaveValue('');
  await expect(page.locator('#optin')).not.toBeChecked();
  await expect(page.locator('#join')).toBeEnabled();
  // Cross the previous simulation's 850 ms response boundary.
  await page.waitForTimeout(950);
  await expect(page.locator('#entry')).toBeVisible();
  await expect(page.locator('#result')).toBeHidden();
});

test('finite routes pause with dialogs, preference changes, visibility and scrolling', async ({
  page,
}) => {
  const meter = page.locator('.meter i');
  const motion = page.locator('#motion');
  const sample = () => meter.getAttribute('style');
  const still = async () => {
    const state = await sample();
    await page.waitForTimeout(250);
    expect(await sample()).toBe(state);
  };
  const moving = async () => {
    const state = await sample();
    await expect.poll(sample).not.toBe(state);
  };
  await still();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await moving();
  await page.locator('#overview .join').click();
  await still();
  await page.keyboard.press('Escape');
  await moving();
  // Synthesize a visibility event. Headless browser tabs need not background.
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await still();
  await page.evaluate(() => {
    Reflect.deleteProperty(document, 'hidden');
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await moving();
  await page.locator('.tools a').click();
  await expect
    .poll(() => page.locator('#overview').evaluate((el) => el.getBoundingClientRect().bottom))
    .toBeLessThan(2);
  await page.waitForTimeout(120);
  await still();
  const section = page.locator('.diagram circle').first();
  const before = await section.getAttribute('transform');
  await page.locator('summary').nth(1).click();
  await expect.poll(() => section.getAttribute('transform')).not.toBe(before);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await moving();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(motion).toHaveAccessibleName('Play motion');
  await still();
});

test('no remote resources, inactive artwork, browser policy violations or script errors', async ({
  page,
  baseURL,
}) => {
  const faults: string[] = [];
  const images: string[] = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (url.origin !== baseURL || request.method() !== 'GET' || url.search)
      faults.push(request.url());
    if (url.pathname.endsWith('.webp')) images.push(url.pathname);
  });
  page.on('pageerror', (error) => faults.push(error.message));
  await page.addInitScript(() => {
    document.addEventListener('securitypolicyviolation', (event) => {
      document.documentElement.dataset.violation = event.violatedDirective;
    });
  });
  await page.reload();
  await page.evaluate(async () => {
    await document.fonts.ready;
    await document.querySelector<HTMLImageElement>('.atlas img')!.decode();
  });
  await page.locator('#overview .join').click();
  await page.locator('#signup [data-panel=privacy]').click();
  await expect(page.locator('#privacy')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#signup')).toBeVisible();
  await page.keyboard.press('Escape');
  expect(images).toEqual([
    page.viewportSize()!.width <= 720 ? '/art/atlas-small.webp' : '/art/atlas.webp',
  ]);
  expect(await page.locator('html').getAttribute('data-violation')).toBeNull();
  expect(faults).toEqual([]);
});

test('field controls respond and direct scroll jumps reveal passed content', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.reload();
  const nodes = page.locator('[data-field-mode="network"]');
  await nodes.click();
  await expect(nodes).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-field-mode="orbit"]')).toHaveAttribute('aria-pressed', 'false');
  const density = page.locator('[data-field-density]');
  await density.evaluate((input) => {
    const field = input as HTMLInputElement;
    field.value = '42';
    field.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await expect(density).toHaveValue('42');
  await page.locator('#motion').click();
  await expect(page.locator('[data-field-status]')).toHaveText('STATIC');
  const canvas = page.locator('.field-canvas');
  const before = await canvas.evaluate((element) => (element as HTMLCanvasElement).toDataURL());
  await canvas.dispatchEvent('pointermove', { clientX: 700, clientY: 400 });
  expect(
    await canvas.evaluate((element) => (element as HTMLCanvasElement).toDataURL()),
  ).not.toBe(before);
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
  await expect(page.locator('#research .study')).toHaveClass(/is-visible/);
  await expect(page.locator('#principles article').last()).toHaveClass(/is-visible/);
});
