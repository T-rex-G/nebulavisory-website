import { test, expect, type Page } from '@playwright/test';

const tagline = 'See Beyond The Unseen';
const layouts = [
  [320, 640],
  [390, 844],
  [768, 1024],
  [1024, 768],
  [1440, 900],
  [568, 320],
  [844, 390],
  [320, 568],
  [600, 700],
  [721, 740],
  [921, 650],
  [1280, 600],
  [1536, 695],
  [2560, 1440],
] as const;

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
});

async function checkIdentity(page: Page) {
  await expect(page.locator('.bar > .brand')).toContainText('Nebulavisory');
  await expect(page.locator('h1')).toHaveCount(1);
  const heading = page.locator('main #overview h1');
  await expect(heading).toBeVisible();
  await expect(heading).toHaveText(tagline);
  await expect(page.locator('.bar img[src$="mark.svg"]').first()).toBeVisible();
}

test('official identity and neutral and signal-orange artwork on phone and desktop', async ({
  page,
  browserName,
}) => {
  await checkIdentity(page);
  await expect(page.locator('#overview a.join')).toHaveAttribute('href', '/technology/');
  await expect(page.locator('#access a[href="/research/"]')).toBeVisible();
  await expect(page.locator('#story .chapter')).toHaveCount(4);

  // Sample a composited PNG, including pixels painted by artwork and gradients.
  // Run once per size in Chromium to avoid platform differences in font rasterization.
  if (browserName !== 'chromium') return;
  for (const [width, height] of [layouts[1], layouts[4]]) {
    await page.setViewportSize({ width, height });
    await page.evaluate(async () => {
      await document.fonts.ready;
      // Let responsive pictures select their new source before decoding.
      await new Promise(requestAnimationFrame);
      await new Promise(requestAnimationFrame);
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

test('keyboard controls motion and reaches the four security story chapters', async ({ page }) => {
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
    'Locate the change',
    'Test the connection',
    'Hold for review',
    'Check the new release',
  ]);
  for (const topic of ['adversarial', 'defense', 'autonomy', 'assurance']) {
    await expect(page.locator('#' + topic + ' .topic-link')).toHaveAttribute(
      'href',
      '/research/#' + topic,
    );
  }
});

test('reflow and action placement across narrow, tablet and wide layouts', async ({ page }) => {
  const actions = page.locator(
    '#motion, .focus-control, .join, .chapter h3, .chapter .topic-link, footer a:visible',
  );
  for (const [width, height] of layouts) {
    await page.setViewportSize({ width, height });
    await page.evaluate(() => document.fonts.ready);
    const label = width + ' × ' + height;
    // Read one layout per viewport instead of crossing the browser protocol
    // for every box. Keep Playwright's own visibility test for the entire set.
    const { scrollWidth, opening, controls } = await actions.evaluateAll((nodes) => {
      const rect = (node: Element) => {
        const { left, right, top, bottom } = node.getBoundingClientRect();
        return { left, right, top, bottom };
      };
      return {
        scrollWidth: document.documentElement.scrollWidth,
        opening: ['#overview .join', '.focus-control', 'h1', '.tools'].map((selector) => ({
          selector,
          boxes: Array.from(document.querySelectorAll(selector), rect),
        })),
        controls: nodes.map(rect),
      };
    });
    expect(scrollWidth, label).toBeLessThanOrEqual(width);
    for (const { selector, boxes } of opening) {
      const target = label + ' ' + selector;
      expect(boxes, target).toHaveLength(1);
      expect(boxes[0].top, target).toBeGreaterThan(0);
      expect(boxes[0].bottom, target).toBeLessThanOrEqual(height + 1);
    }
    expect(controls.length, label).toBeGreaterThan(0);
    await expect(actions.filter({ visible: true }), label).toHaveCount(controls.length);
    for (const box of controls) {
      expect(box.left, label).toBeGreaterThanOrEqual(-1);
      expect(box.right, label).toBeLessThanOrEqual(width + 1);
    }
  }
});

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
    await expect(page.locator('.study').last()).toHaveCSS(
      'background-image',
      /study-3(-small)?\.webp/,
    );
    await expect(page.locator('.stage')).toBeHidden();
    await expect(
      page.locator('[data-panel]:visible, #motion:visible, .focus-control:visible'),
    ).toHaveCount(0);
    for (const local of ['contact', 'security']) {
      const email = local + '@nebulavisory.com';
      await expect(page.locator('footer a[href="mailto:' + email + '"]')).toBeVisible();
    }
  } finally {
    await context.close();
  }
});

test('optics pause on preference, visibility, page lifecycle and scroll changes', async ({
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
  // Exercise both paths even where the browser test harness disables bfcache.
  await page.evaluate(() =>
    window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true })),
  );
  await still();
  await page.evaluate(() =>
    window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })),
  );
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

test('home fetches only the relevant optical plate before scrolling', async ({ page }) => {
  const images: string[] = [];
  page.on('request', (request) => {
    const path = new URL(request.url()).pathname;
    if (path.endsWith('.webp')) images.push(path);
  });
  await page.reload();
  await page.evaluate(async () => {
    await document.fonts.ready;
    await document.querySelector<HTMLImageElement>('.instrument img')!.decode();
  });
  expect(images).toEqual([
    page.viewportSize()!.width <= 720 ? '/art/iris-small.webp' : '/art/iris.webp',
  ]);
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
  expect(text).toBeTruthy();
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
    'Building intelligent systems to trace risk from code to release. Our first focus is Code Security.',
  );
  await expect(page.locator('#question')).not.toContainText('AI agents can act on both sides');
  await expect(page.locator('.optics')).toHaveAttribute('aria-hidden', 'true');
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

test('story moves in both directions, resolves each distinct exposure and provides a static alternative', async ({
  page,
}) => {
  const stage = page.locator('.stage');
  await expect(stage).toBeHidden();
  await expect(page.locator('html')).toHaveClass(/\bstatic-story\b/);
  await expect(page.locator('#motion')).toHaveAccessibleName('Play motion');
  // Observe the initial static layout for a paint. CDP can acknowledge a
  // media override before the change event and the new layout take effect.
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
      }),
  );
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(stage).toBeVisible();
  await expect(page.locator('html')).toHaveClass(/\bstory-on\b/);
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
    await expect(canvas).toHaveAttribute('data-frame', String(index));
    // The projection now draws the material, marks and light into the same buffer.
    // Check for a full subject in the actual composited stage and compare the lit area.
    await expect(canvas).toBeVisible();
    expect(await canvas.evaluate((el) => Number(getComputedStyle(el).opacity))).toBeGreaterThan(
      0.45,
    );
    const raster = await canvas.evaluate((el) => {
      const out = document.createElement('canvas');
      out.width = 144;
      out.height = 120;
      const ctx = out.getContext('2d')!;
      ctx.drawImage(el as HTMLCanvasElement, 0, 0, 144, 120);
      const pixels = ctx.getImageData(0, 0, 144, 120).data;
      let highlights = 0,
        signal = 0;
      for (let n = 0; n < pixels.length; n += 4) {
        if (pixels[n + 1] > 90 && pixels[n + 3] > 150) highlights++;
        if (pixels[n] > pixels[n + 1] * 1.6 && pixels[n] > 110 && pixels[n + 3] > 150) signal++;
      }
      return { highlights, signal };
    });
    expect(raster.highlights).toBeGreaterThan(220);
    expect(raster.signal).toBeGreaterThan(24);
    const image = await canvas.evaluate((el) => (el as HTMLCanvasElement).toDataURL('image/png'));
    expect(image.length).toBeGreaterThan(10000);
    if (index !== 0 || !pictures.size) pictures.add(image);
  }
  expect(pictures.size).toBe(4);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(canvas).toBeHidden();
  await expect(canvas).toHaveAttribute('width', '0');
  await expect(canvas).not.toHaveAttribute('data-frame');
  await expect(page.locator('.study').first()).toHaveCSS(
    'background-image',
    /study-0(-small)?\.webp/,
  );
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
