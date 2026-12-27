import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const routes = [
  '/',
  '/technology/',
  '/research/',
  '/company/',
  '/trust/',
  '/contact/',
  '/early-access/',
  '/404.html',
];
const emails = ['contact', 'security'].map((name) => 'mailto:' + name + '@nebulavisory.com');

async function open(page: Page, route: string) {
  const response = await page.goto(route);
  expect(response?.status(), route).toBe(route === '/404.html' ? 404 : 200);
  await page.evaluate(() => document.fonts.ready);
  return response!.headers();
}

test('direct visits preserve headers, links, closed status and local-only resources', async ({
  page,
  baseURL,
  request,
}) => {
  const faults: string[] = [];
  const fragments = new Map<string, Set<string>>();
  const links = new Set<string>();
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  page.on('pageerror', (e) => faults.push(e.message));
  page.on('request', (req) => {
    const url = new URL(req.url());
    if (
      url.origin !== baseURL ||
      req.method() !== 'GET' ||
      url.search ||
      ['fetch', 'xhr', 'websocket'].includes(req.resourceType())
    )
      faults.push(req.url());
  });
  page.on('response', (r) => {
    if (!r.ok() && !(r.url() === baseURL + '/404.html' && r.status() === 404)) faults.push(r.url());
  });
  await page.addInitScript(() => {
    document.addEventListener('securitypolicyviolation', (event) => {
      document.documentElement.dataset.violation = event.violatedDirective;
    });
  });
  for (const route of routes) {
    const headers = await open(page, route);
    for (const directive of [
      'default-src',
      'connect-src',
      'form-action',
      'frame-ancestors',
      'object-src',
      'base-uri',
    ])
      expect(headers['content-security-policy'], route).toContain(directive + " 'none'");
    expect(headers['content-security-policy'], route).not.toMatch(/unsafe-(?:inline|eval)/);
    for (const api of ['camera', 'microphone', 'geolocation'])
      expect(headers['permissions-policy'], route).toContain(api + '=()');
    expect(headers['x-frame-options']).toBe('DENY');
    expect(headers['referrer-policy']).toBe('no-referrer');
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['x-robots-tag']).toMatch(/noindex,\s*nofollow/);
    const info = await page.evaluate(() => ({
      ids: Array.from(document.querySelectorAll('[id]'), (el) => el.id),
      anchors: Array.from(document.links, (el) => el.href),
      forms: document.querySelectorAll(
        'form,input,textarea,[contenteditable],select,#signup,dialog',
      ).length,
      storage: [localStorage.length, sessionStorage.length],
      policy: document.documentElement.dataset.violation,
      html: document.documentElement.outerHTML,
      description: document.querySelector<HTMLMetaElement>('meta[name="description"]')?.content,
      canonical: !!document.querySelector('link[rel=canonical]'),
      title: document.title,
    }));
    expect(info.forms, route).toBe(0);
    expect(info.storage, route).toEqual([0, 0]);
    expect(info.policy, route).toBeUndefined();
    expect(info.html, route).not.toMatch(
      /@example\.test|Subscription confirmed|Join the waitlist|Waitlist preview|Simulate confirmation/i,
    );
    expect(info.canonical, route).toBe(false);
    expect(info.ids.length, route).toBe(new Set(info.ids).size);
    expect(info.title, route).toContain('Nebulavisory');
    expect(info.description, route).toBeTruthy();
    expect(info.description, route).not.toContain('&amp;');
    titles.add(info.title);
    descriptions.add(info.description!);
    await expect(page.locator('main h1')).toHaveCount(1);
    await expect(page.locator('meta[name=robots]')).toHaveAttribute(
      'content',
      /noindex,\s*nofollow/,
    );
    for (const [property, value] of [
      ['title', info.title],
      ['description', info.description!],
    ]) {
      await expect(page.locator('meta[property="og:' + property + '"]')).toHaveAttribute(
        'content',
        value,
      );
      await expect(page.locator('meta[name="twitter:' + property + '"]')).toHaveAttribute(
        'content',
        value,
      );
    }
    if (route !== '/404.html')
      expect(
        await page
          .locator((route === '/early-access/' ? 'footer' : '.bar') + ' a[aria-current="page"]')
          .evaluateAll((items) => items.map((i) => i.getAttribute('href'))),
        route,
      ).toContain(route);
    for (const href of emails) {
      await expect(page.locator('footer a[href="' + href + '"]')).toBeVisible();
      if (route === '/contact/')
        await expect(page.locator('main a[href="' + href + '"]').first()).toBeVisible();
    }
    if (route === '/early-access/')
      await expect(page.locator('main')).toContainText(/early access\s*is not yet open/i);
    fragments.set(route, new Set(info.ids));
    for (const url of info.anchors) links.add(url);
    expect(await page.context().cookies()).toEqual([]);
  }
  expect(titles.size).toBe(routes.length);
  expect(descriptions.size).toBe(routes.length);
  for (const href of links) {
    if (emails.includes(href)) continue;
    const url = new URL(href);
    expect(url.origin, href).toBe(baseURL);
    expect(fragments.has(url.pathname), href).toBe(true);
    if (url.hash)
      expect(fragments.get(url.pathname)!.has(decodeURIComponent(url.hash.slice(1))), href).toBe(
        true,
      );
  }
  expect(faults).toEqual([]);
  const robots = await request.get('/robots.txt');
  expect(await robots.text()).toMatch(/Disallow:\s*\/\s*$/);
});

test('a missing nested URL shows the designed 404 and offers a route home', async ({ page }) => {
  const result = await page.goto('/unknown/missing/');
  expect(result?.status()).toBe(404);
  await expect(page.locator('main h1')).toBeVisible();
  await page.locator('main a[href="/"]').first().click();
  await expect(page.locator('#overview h1')).toBeVisible();
});

test('narrow, landscape, portrait tablet and desktop reflow with enlarged reading text', async ({
  page,
}) => {
  test.setTimeout(60000);
  for (const route of routes) {
    await open(page, route);
    for (const [width, height] of [
      [1440, 900],
      [768, 1024],
      [568, 320],
      [390, 844],
      [320, 568],
    ]) {
      await page.setViewportSize({ width, height });
      const contentWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect.soft(contentWidth, route + ' at ' + width).toBeLessThanOrEqual(width + 1);
      if (route === '/contact/') {
        const lines = await page.locator('.mail a').evaluateAll((links) =>
          links.map((link) => {
            const text = document.createRange();
            text.selectNodeContents(link.firstChild!);
            return new Set([...text.getClientRects()].filter((r) => r.width > 0).map((r) => r.y))
              .size;
          }),
        );
        expect.soft(lines, 'Contact addresses at ' + width).toEqual([1, 1]);
      }
    }
    // Browser zoom changes the effective viewport. Separately double the
    // computed paragraph size at 320px to catch clipping in long-form copy.
    const overflow = await page.evaluate(() => {
      for (const node of document.querySelectorAll<HTMLElement>('main p'))
        node.style.fontSize = 2 * parseFloat(getComputedStyle(node).fontSize) + 'px';
      return document.documentElement.scrollWidth;
    });
    expect.soft(overflow, route + ' with enlarged text').toBeLessThanOrEqual(321);
  }
});

test('touch and keyboard menu pauses optics, dismisses, returns focus and navigates', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await open(page, '/');
  const menu = page.locator('.bar details.menu');
  const trigger = menu.locator('summary');
  const meter = page.locator('.meter i');
  await expect(trigger).toHaveAccessibleName(/\S/);
  await trigger.press('Enter');
  await expect(menu).toHaveAttribute('open', '');
  // A native disclosure dispatches toggle asynchronously.
  await page.waitForTimeout(90);
  const sample = await meter.getAttribute('style');
  await page.waitForTimeout(240);
  expect(await meter.getAttribute('style')).toBe(sample);
  await page.keyboard.press('Tab');
  await page.keyboard.press('Escape');
  await expect(menu).not.toHaveAttribute('open', '');
  await expect(trigger).toBeFocused();
  await expect.poll(() => meter.getAttribute('style')).not.toBe(sample);
  if (await page.evaluate(() => navigator.maxTouchPoints > 0)) await trigger.tap();
  else await trigger.click();
  await expect(menu.locator('a[href="/contact/"]')).toBeVisible();
  await expect(menu.locator('a[href="/early-access/"]')).toHaveCount(0);
  const link = menu.locator('a[href="/contact/"]');
  if (await page.evaluate(() => navigator.maxTouchPoints > 0)) await link.tap();
  else await link.click();
  await expect(page).toHaveURL(/\/contact\/$/);
  await expect(menu).not.toHaveAttribute('open', '');
  const closed = page.locator('footer a[href="/early-access/"]');
  await expect(closed).toContainText('Closed');
  if (await page.evaluate(() => navigator.maxTouchPoints > 0)) await closed.tap();
  else await closed.click();
  await expect(page).toHaveURL(/\/early-access\/$/);
  await expect(page.locator('main')).toContainText(/early access\s*is not yet open/i);
  await expect(menu).not.toHaveAttribute('open', '');
  await page.goBack();
  await expect(page).toHaveURL(/\/contact\/$/);
  await page.goBack();
  await expect(menu).not.toHaveAttribute('open', '');
  await expect(page.locator('#overview')).toBeVisible();
});

test('short landscape menu reaches the last destination and desktop resizing keeps links usable', async ({
  page,
}) => {
  await page.setViewportSize({ width: 568, height: 320 });
  await open(page, '/company/');
  const menu = page.locator('details.menu');
  await menu.locator('summary').click();
  const last = menu.locator('a').last();
  await last.scrollIntoViewIfNeeded();
  await expect(last).toBeInViewport();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(menu).toBeHidden();
  await page.locator('.bar a[href="/contact/"]:visible').first().click();
  await expect(page).toHaveURL(/\/contact\/$/);
});

test('motion-enabled menu navigation reaches every route without aborted transitions', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await open(page, '/');
  const menu = page.locator('.bar details.menu');
  for (const path of [...routes.slice(1, -1), '/']) {
    if (path === '/early-access/') {
      await page.locator('footer a[href="/early-access/"]').click();
    } else {
      await menu.locator('summary').click();
      await menu.locator('a[href="' + path + '"]').click();
    }
    await page.waitForURL((url) => url.pathname === path);
    await expect(menu).toHaveJSProperty('open', false);
    await expect(page.locator('main h1')).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
  }
  expect(errors).toEqual([]);
});

test('history restores working controls without double toggles or stale page handlers', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.setViewportSize({ width: 1280, height: 850 });
  await open(page, '/');
  const focus = page.locator('.focus-control');
  for (const reducedMotion of ['reduce', 'no-preference'] as const) {
    await page.emulateMedia({ reducedMotion });
    await page.locator('#overview a.join').press('Enter');
    await expect(page).toHaveURL(/\/technology\/$/);
    const switches = page.locator('.switches button');
    // WebKit can commit the URL before the new document has enabled its controls.
    await expect(switches.nth(1)).toBeVisible();
    await switches.nth(1).press('Space');
    await expect(switches.nth(1)).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.switches [aria-pressed=true]')).toHaveCount(1);
    await switches.first().press('Enter');
    await expect(switches.first()).toHaveAttribute('aria-pressed', 'true');
    await page.goBack();
    await expect(focus).toBeVisible();
    await focus.press('Space');
    await expect(focus).toHaveAttribute('aria-pressed', 'true');
    await focus.press('Space');
    await expect(focus).toHaveAttribute('aria-pressed', 'false');
    await page.goForward();
    await expect(switches.first()).toBeVisible();
    await page.goBack();
  }
  expect(errors).toEqual([]);
});

test('topic links open their intended research detail and summaries work by keyboard', async ({
  page,
}) => {
  await open(page, '/');
  await page.locator('#defense .topic-link').click();
  await expect(page).toHaveURL(/\/research\/#defense$/);
  const topics = page.locator('details.topic');
  await expect(topics).toHaveCount(4);
  await expect(topics.nth(1)).toHaveJSProperty('open', true);
  await topics.nth(1).locator('summary').press('Space');
  await expect(topics.nth(1)).toHaveJSProperty('open', false);
  await topics.nth(3).locator('summary').press('Enter');
  await expect(topics.nth(3)).toHaveJSProperty('open', true);
});

test.describe('native navigation', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  test('all routes remain readable without scripting, with native navigation and topic disclosure', async ({
    page,
  }) => {
    for (const route of routes) {
      await page.goto(route);
      await expect(page.locator('main h1')).toBeVisible();
      if (route === '/company/') {
        await expect(page.locator('.still')).toBeVisible();
        await expect(page.locator('.boundary')).toBeHidden();
      }
      if (route === '/technology/') {
        await expect(page.locator('.notes h2:visible')).toHaveCount(3);
        await expect(page.locator('.readout article:visible')).toHaveCount(3);
        await expect(page.locator('.pins')).toBeHidden();
      }
      await expect(page.locator('.bar .brand').first()).toBeVisible();
      await expect(
        page.locator('.switches button:visible, #motion:visible, .focus-control:visible'),
      ).toHaveCount(0);
    }
    await page.locator('.menu summary').press('Enter');
    await page.locator('.menu a[href="/research/"]').press('Enter');
    await expect(page).toHaveURL(/\/research\/$/);
    const topic = page.locator('details.topic').nth(2);
    const initial = await topic.getAttribute('open');
    await topic.locator('summary').press('Enter');
    if (initial === null) await expect(topic).toHaveAttribute('open', '');
    else await expect(topic).not.toHaveAttribute('open', '');
  });
});

async function scan(page: Page, label: string) {
  const result = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect
    .soft(
      result.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
      label,
    )
    .toEqual([]);
}

for (const [width, height] of [
  [390, 844],
  [1440, 900],
]) {
  test('axe WCAG A and AA across routes and interactive states at ' + width, async ({ page }) => {
    test.setTimeout(90000);
    await page.setViewportSize({ width, height });
    for (const route of routes) {
      await open(page, route);
      if (route === '/research/')
        await page
          .locator('details.topic')
          .nth(1)
          .evaluate((el) => {
            (el as HTMLDetailsElement).open = true;
          });
      if (route === '/technology/') {
        await page.locator('.pins button').nth(2).click();
        await page.locator('.switches button').nth(1).click();
      }
      if (route === '/company/') await page.locator('.boundary').click();
      await scan(page, route);
      if (route === '/') {
        if (width === 390) {
          await page.locator('.menu summary').click();
          await scan(page, 'menu');
          await page.keyboard.press('Escape');
        }
        await page.emulateMedia({ reducedMotion: 'no-preference' });
        await page.locator('.chapter').first().scrollIntoViewIfNeeded();
        await expect(page.locator('.stage nav a[aria-current]')).toHaveCount(1);
        await scan(page, 'home narrative');
        await page.emulateMedia({ reducedMotion: 'reduce' });
      }
    }
  });
}

test('decision follows the selected question and the other pages stay independent of home scripts', async ({
  page,
}) => {
  await open(page, '/technology/');
  const controls = page.locator('.switches button');
  for (const index of [1, 2, 0]) {
    await controls.nth(index).press('Space');
    await expect(controls.nth(index)).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#note-' + index)).toBeVisible();
    await expect(page.locator('.notes>div:visible')).toHaveCount(1);
  }
  for (const route of routes.slice(1)) {
    await open(page, route);
    await expect(page.locator('canvas')).toHaveCount(route === '/company/' ? 1 : 0);
    await expect(page.locator('.instrument, dialog, #state, #result, #motion')).toHaveCount(0);
    const scripts = await page
      .locator('script[src]')
      .evaluateAll((items) => items.map((item) => item.getAttribute('src')));
    expect(scripts.join(' ')).not.toMatch(/\/index\.astro|waitlist/i);
  }
});

test('the four figures and visible chapter links stay available under mobile text enlargement', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await open(page, '/');
  const first = page.locator('#adversarial');
  await first.evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
  await expect(page.locator('.stage nav a').first()).toHaveAttribute('aria-current', 'step');
  const gap = await page.evaluate(
    () =>
      document.querySelector('#adversarial .chapter-copy')!.getBoundingClientRect().top -
      document.querySelector('.stage nav')!.getBoundingClientRect().bottom,
  );
  expect(gap).toBeGreaterThanOrEqual(0);
  expect(gap).toBeLessThan(102);
  const links = page.locator('.chapter .topic-link');
  await page.evaluate(() =>
    document
      .querySelectorAll<HTMLElement>('.chapter p')
      .forEach((node) => (node.style.fontSize = '200%')),
  );
  for (const link of await links.all()) {
    await expect(link).toHaveAccessibleName(/^Explore topic/);
    await link.evaluate((e) => e.scrollIntoView({ behavior: 'instant', block: 'end' }));
    await expect(link).toBeInViewport();
  }
});

test('Company illustration separates on demand and releases its backing store on pagehide', async ({
  page,
}) => {
  await open(page, '/company/');
  const control = page.getByRole('button', { name: 'Separate the layers of the illustration' });
  const image = page.locator('.still');
  const widths = () =>
    page
      .locator('canvas')
      .evaluateAll((nodes) => nodes.map((el) => (el as HTMLCanvasElement).width));
  const ready = async () => (await widths()).filter((n) => n > 100).length;
  const hand = page.locator('.hand img');
  const reflection = () => hand.evaluate((el) => getComputedStyle(el).filter);
  const sphere = () =>
    control.locator('canvas').evaluate((el) => (el as HTMLCanvasElement).toDataURL('image/png'));
  await hand.evaluate((el) => (el as HTMLImageElement).decode());
  await expect(hand).toBeVisible();
  await expect(control).toHaveAttribute('aria-pressed', 'false');
  await expect.poll(ready).toBe(1);
  await expect(image).toBeHidden();
  const initial = await sphere();
  const warm = await reflection();
  await control.press('Enter');
  await expect.poll(async () => (await sphere()) !== initial).toBe(true);
  await expect.poll(reflection).not.toBe(warm);
  await expect(hand).toHaveCSS('transform', 'none');
  await expect(control).toHaveAttribute('aria-pressed', 'true');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.evaluate(() =>
    window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true })),
  );
  expect(await widths()).toEqual([0]);
  await expect(hand).toBeVisible();
  await expect(image).toBeVisible();
  await page.evaluate(() =>
    window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })),
  );
  await expect.poll(ready).toBe(1);
  await expect(control).toHaveAttribute('aria-pressed', 'true');
  await control.press('Space');
  await expect(control).toHaveAttribute('aria-pressed', 'false');
  await expect(control).toBeFocused();
  await expect.poll(reflection).toBe(warm);
});

test('Company keeps the hand and static sphere when Canvas is unavailable', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', { value: () => null }),
  );
  await open(page, '/company/');
  await expect(page.locator('.boundary')).toBeHidden();
  await expect(page.locator('.still')).toBeVisible();
  await expect(page.locator('.hand img')).toBeVisible();
  await page
    .locator('.hand img, .still')
    .evaluateAll((images) => Promise.all(images.map((el) => (el as HTMLImageElement).decode())));
  await page.locator('a[href="#mission"]').click();
  await expect(page.locator('#mission')).toBeInViewport();
});

test('native scroll lifts the signal from the palm and reverses without moving the document', async ({
  page,
  browserName,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await open(page, '/company/');
  const orb = page.locator('.aperture');
  const width = () => orb.evaluate((el) => el.getBoundingClientRect().width);
  const initial = await width();
  const supported = await page.evaluate(
    () =>
      CSS.supports('animation-timeline: view()') &&
      CSS.supports('animation-range: exit-crossing 0% exit-crossing 50%'),
  );
  if (browserName === 'chromium') expect(supported).toBe(true);
  await page.evaluate(() => window.scrollTo({ top: 490, behavior: 'instant' }));
  if (supported) await expect.poll(width).toBeLessThan(initial * 0.96);
  else expect(await width()).toBeCloseTo(initial, 0);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect.poll(width).toBeCloseTo(initial, 0);
  expect(await page.evaluate(() => scrollY)).toBeCloseTo(490, 0);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect.poll(width).toBeCloseTo(initial, 0);
});

test('technology example wraps on keyboard input and respects motion preferences', async ({
  page,
}) => {
  await open(page, '/technology/');
  const pins = page.locator('.pins button');
  await expect(pins).toHaveText(['Trace', 'Validate', 'Retest']);
  const select = async (i: number) => {
    await expect(pins.nth(i)).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.pins [aria-pressed=true]')).toHaveCount(1);
    await expect(page.locator('.readout article:visible')).toHaveId('area-' + i);
    await expect(page.locator('.atlas')).toHaveAttribute('data-state', String(i));
    await expect(page.locator('.point.at' + i)).toHaveCSS('opacity', '1');
  };
  await select(0);
  await pins.first().press('ArrowLeft');
  await select(2);
  await expect(pins.last()).toBeFocused();
  await pins.last().press('ArrowRight');
  await select(0);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  for (const i of [2, 1, 0]) {
    await pins.nth(i).click();
    await select(i);
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await pins.first().press('End');
  await select(2);
  await expect
    .poll(() => page.locator('.atlas').evaluate((el) => el.getAnimations({ subtree: true }).length))
    .toBe(0);
});
test('site directory links to a complete research example with related reading', async ({
  page,
}) => {
  await open(page, '/company/');
  const nav = page.getByRole('navigation', { name: 'Site directory' });
  await expect(nav.locator('div')).toHaveCount(4);
  await nav.locator('a[href="/research/#autonomy"]').click();
  await expect(page.locator('#autonomy details')).toHaveJSProperty('open', true);
  await expect(page.locator('#autonomy figcaption')).toBeVisible();
  await page.locator('#autonomy .essay a').click();
  await expect(page.locator('#assurance details')).toHaveJSProperty('open', true);
  await page.goBack();
  await expect(page).toHaveURL(/#autonomy$/);
});
test('rapid sphere reversal and rotation preserve the hand, explanation and focus', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await open(page, '/company/');
  const key = page.locator('#core-key'),
    toggle = page.locator('.boundary');
  await expect(key).toBeHidden();
  for (let i = 0; i < 3; i++) await toggle.press('Enter');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 844, height: 390 });
  await expect(key).toBeVisible();
  await expect(page.locator('.hand img')).toBeVisible();
  await expect(toggle).toBeFocused();
  await toggle.press('Space');
  await expect(key).toBeHidden();
});

test('a delayed module leaves the dependency illustration and first explanation in place', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  // Delay only module delivery. Some engines resolve fonts.ready after deferred
  // scripts, so measure offsets from the artwork instead of awaiting the load event.
  await page.route('**/*.js', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1100));
    await route.continue();
  });
  const position = () =>
    page.evaluate(() => {
      const top = document.querySelector('.atlas')!.getBoundingClientRect().top;
      return ['.loom', '#area-0'].map((selector) =>
        Math.round(document.querySelector(selector)!.getBoundingClientRect().top - top),
      );
    });
  await page.goto('/technology/', { waitUntil: 'commit' });
  await expect(page.locator('.readout article:visible')).toHaveCount(3);
  await expect(page.locator('.atlas')).toHaveCSS('display', 'grid');
  const before = await position();
  await expect(page.locator('.pins button').first()).toBeVisible();
  await expect(page.locator('.readout article:visible')).toHaveCount(1);
  expect(await position()).toEqual(before);
});
