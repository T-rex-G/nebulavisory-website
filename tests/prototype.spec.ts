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
  [568, 320],
  [844, 390],
  [320, 568],
] as const;

test.beforeEach(async ({ page }) => {
  const response = await page.goto('/');
  expect(response?.ok()).toBeTruthy();
  const headers = response!.headers();
  for (const directive of ['default-src', 'connect-src', 'form-action', 'frame-ancestors']) {
    expect(headers['content-security-policy']).toContain(directive + " 'none'");
  }
  expect(headers['permissions-policy']).toContain('camera=()');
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

test('official identity and neutral and signal-orange artwork on phone and desktop', async ({
  page,
  browserName,
}) => {
  await checkIdentity(page);
  await expect(page.locator('#overview ' + signup)).toBeVisible();
  await expect(page.locator(signup)).toHaveCount(2);
  await expect(page.locator('#story .chapter')).toHaveCount(4);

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
        if (Math.max(r, g, b) - Math.min(r, g, b) > 16 && (g > r || b > g + 6)) {
          return { x: (i / 4) % canvas.width, y: Math.floor(i / 4 / canvas.width), r, g, b };
        }
      }
      return null;
    }, png.toString('base64'));
    expect(tint, 'First unexpected hue at ' + width + 'px').toBeNull();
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
    await expect(page.locator('#state')).toHaveText('Confirmation pending');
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

test('keyboard controls motion, research and both registration triggers', async ({ page }) => {
  const motion = page.locator('#motion');
  await expect(motion).toHaveAccessibleName('Play motion');
  await motion.press('Enter');
  await expect(motion).toHaveAccessibleName('Pause motion');
  await motion.press('Space');
  await expect(motion).toHaveAccessibleName('Play motion');

  await page.locator('.tools a').press('Enter');
  await expect(page).toHaveURL(/#research$/);
  await expect(page.locator('#question')).toBeInViewport();
  await expect(page.locator('#story .chapter h3')).toHaveText([
    'Adversarial intelligence',
    'Adaptive defense',
    'Trusted autonomy',
    'Continuous assurance & resilience',
  ]);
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
    for (const selector of ['#overview .join', '.focus-control', 'h1']) {
      const box = (await page.locator(selector).boundingBox())!;
      expect(box.y, label).toBeGreaterThan(0);
      expect(box.y + box.height, label).toBeLessThanOrEqual(height + 1);
    }
    const actions = page.locator(
      'header [data-panel=contact], #motion, .focus-control, .join, .chapter h3, footer [data-panel]',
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
    for (const id of ['overview', 'research', 'signup', 'pending']) {
      if (id === 'research') {
        await page.emulateMedia({ reducedMotion: 'no-preference' });
        await page.locator('.chapter').first().scrollIntoViewIfNeeded();
        await expect(page.locator('.stage nav a[aria-current]')).toHaveCount(1);
      } else if (id === 'signup') {
        await page.locator(signup).last().click();
        await page.selectOption('#sample', 'demo');
      } else if (id === 'pending') {
        await page.check('#optin');
        await page.click('#join');
        await expect(page.locator('#state')).toHaveText('Confirmation pending');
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
    await expect(page.locator('#story .chapter')).toHaveCount(4);
    await expect(page.locator('.chapter p').last()).toBeVisible();
    await expect(page.locator('.study').last()).toHaveCSS('background-image', /study-3.webp/);
    await expect(page.locator('.stage')).toBeHidden();
    await expect(
      page.locator('[data-panel]:visible, #motion:visible, .focus-control:visible'),
    ).toHaveCount(0);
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

test('optical sequence pause with dialogs, preference changes, visibility and scrolling', async ({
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
  const marker = page.locator('.stage nav a').nth(1);
  await marker.press('Enter');
  await expect(marker).toHaveAttribute('aria-current', 'step');
  await still();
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
    await document.querySelector<HTMLImageElement>('.instrument img')!.decode();
  });
  await page.locator('#overview .join').click();
  await page.locator('#signup [data-panel=privacy]').click();
  await expect(page.locator('#privacy')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#signup')).toBeVisible();
  await page.keyboard.press('Escape');
  expect(images).toEqual([
    page.viewportSize()!.width <= 720 ? '/art/iris-small.webp' : '/art/iris.webp',
  ]);
  expect(await page.locator('html').getAttribute('data-violation')).toBeNull();
  expect(faults).toEqual([]);
});

test('optical focus is keyboard reversible and immediate under reduced motion', async ({
  page,
}) => {
  const button = page.locator('.focus-control');
  const opacity = () =>
    page.locator('.hidden-field').evaluate((el) => getComputedStyle(el).opacity);
  await expect(button).toHaveAccessibleName('Focus illustration');
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  await button.press('Enter');
  expect(await opacity()).toBe('1');
  await expect(button).toHaveAccessibleName('Release focus');
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  await button.press('Space');
  expect(await opacity()).toBe('0');
  await expect(button).toBeFocused();
  await expect(page.locator('#motion')).toHaveAccessibleName('Play motion');
});

test('optical layers stay concentric in motion and release cleanly after interruption', async ({
  page,
}) => {
  const toggle = page.locator('.focus-control');
  const field = page.locator('.hidden-field');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await toggle.click();
  await expect
    .poll(() => field.evaluate((el) => Number(getComputedStyle(el).opacity)))
    .toBeGreaterThan(0.15);
  const offset = await page.evaluate(() => {
    const center = (s: string) => {
      const rect = document.querySelector(s)!.getBoundingClientRect();
      return [rect.x + rect.width / 2, rect.y + rect.height / 2];
    };
    const [x, y] = center('.instrument');
    return Math.max(
      ...['.dial svg', '.inner circle', '.cursor circle', '.hidden-field'].map((s) => {
        const [x1, y1] = center(s);
        return Math.hypot(x - x1, y - y1);
      }),
    );
  });
  expect(offset).toBeLessThan(1);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(field).toHaveCSS('opacity', '1');
  await toggle.click();
  await expect(field).toHaveCSS('opacity', '0');
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
});

test('metadata agrees with the visible identity and preview boundaries', async ({ page }) => {
  await expect(page).toHaveTitle('Nebulavisory — ' + tagline);
  for (const s of ['[property="og:title"]', '[name="twitter:title"]'])
    await expect(page.locator('meta' + s)).toHaveAttribute('content', await page.title());
  const text = await page.locator('meta[name="description"]').getAttribute('content');
  expect(text).toContain('Our research interests');
  await expect(page.locator('#overview .eyebrow')).toHaveText(
    'Cybersecurity Research & Engineering',
  );
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    'content',
    'https://nebulavisory.com/share.jpg',
  );
  for (const s of ['[property="og:description"]', '[name="twitter:description"]'])
    await expect(page.locator('meta' + s)).toHaveAttribute('content', text!);
  await expect(page.locator('#overview p')).toHaveText(
    'Engineering the next generation of intelligent cybersecurity systems.',
  );
  await expect(page.locator('#research .eyebrow')).toHaveText('Our research interests');
  await expect(page.locator('#access p')).toContainText('Registration is not yet open.');
  await expect(page.locator('.optics')).toHaveAttribute('aria-hidden', 'true');
  await expect(page.locator('footer a[href^="mailto:"]')).toHaveText([
    'contact@nebulavisory.com',
    'security@nebulavisory.com',
  ]);
});

test('orange control and focal marks use the original accessible ink pair', async ({ page }) => {
  const pair = await page
    .locator('#overview .join')
    .evaluate((el) => [getComputedStyle(el).color, getComputedStyle(el).backgroundColor]);
  expect(pair).toEqual(['rgb(2, 2, 2)', 'rgb(255, 84, 39)']);
  const luminance = (css: string) =>
    css
      .match(/\d+/g)!
      .map(Number)
      .reduce((total, x, i) => {
        const v = x / 255;
        return (
          total +
          [0.2126, 0.7152, 0.0722][i] * (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
        );
      }, 0);
  expect((luminance(pair[1]) + 0.05) / (luminance(pair[0]) + 0.05)).toBeGreaterThan(4.5);
  await expect(page.locator('.focus-control svg')).toHaveCSS('color', pair[1]);
  await page.locator('.focus-control').press('Enter');
  await expect(page.locator('.amber')).toHaveCSS('opacity', '1');
  await expect(page.locator('.amber')).toHaveCSS('mask-image', /radial-gradient/);
});

test('story moves in both directions, holds its diagram and provides a static alternative', async ({
  page,
}) => {
  await expect(page.locator('.stage')).toBeHidden();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const canvas = page.locator('.stage canvas');
  const pictures = new Set<string>();
  for (const index of [0, 1, 2, 3, 0]) {
    await page
      .locator('.chapter')
      .nth(index)
      .evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
    await expect(page.locator('.stage nav a').nth(index)).toHaveAttribute('aria-current', 'step');
    await expect(page.locator('.caption .active')).toHaveCount(1);
    await expect(canvas).toBeInViewport();
    await expect(page.locator('.chapter h3').nth(index)).toBeInViewport();
    await page.waitForTimeout(90);
    const image = await canvas.evaluate((el) => (el as HTMLCanvasElement).toDataURL('image/png'));
    expect(image.length).toBeGreaterThan(10000);
    if (index !== 0 || !pictures.size) pictures.add(image);
  }
  expect(pictures.size).toBe(4);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(canvas).toBeHidden();
  await expect(canvas).toHaveAttribute('width', '0');
  await expect(page.locator('.study').first()).toHaveCSS('background-image', /study-0.webp/);
});

test('motion-free short view and touch-size chapter navigation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 730, height: 390 });
  await expect(page.locator('.stage')).toBeHidden();
  await page.setViewportSize({ width: 390, height: 844 });
  const link = page.locator('.stage nav a').nth(2);
  await expect(link).toBeVisible();
  const r = await link.boundingBox();
  expect(r!.width).toBeGreaterThanOrEqual(44);
  expect(r!.height).toBeGreaterThanOrEqual(44);
  if (await page.evaluate(() => navigator.maxTouchPoints > 0)) await link.tap();
  else await link.click();
  await expect(link).toHaveAttribute('aria-current', 'step');
  await expect(page.locator('#autonomy h3')).toBeInViewport();
});
