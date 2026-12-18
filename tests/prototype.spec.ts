import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.beforeEach(async ({ page }) => {
  const res = await page.goto('/');
  expect(res?.headers()['content-security-policy']).toContain("connect-src 'none'");
  expect(res?.headers()['x-frame-options']).toBe('DENY');
  await page.evaluate(() => document.fonts.ready);
});

test('fictional only, validation, pending, confirmation, withdrawal, duplicate and no submission', async ({
  page,
}) => {
  const requests: string[] = [];
  page.on('request', (r) => {
    if (r.resourceType() === 'fetch' || r.resourceType() === 'xhr') requests.push(r.url());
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

test('keyboard navigation, dialogs, specimen viewer and reduced motion', async ({ page }) => {
  for (const id of ['contact', 'privacy', 'security', 'legal']) {
    const button = page.locator('[data-panel=' + id + ']').first();
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(button).toBeFocused();
  }
  await page.focus('#next');
  await page.keyboard.press('Enter');
  await expect(page.locator('#number')).toHaveText('02 / 03');
  await page.click('#prev');
  await page.click('#prev');
  await expect(page.locator('#number')).toHaveText('03 / 03');
  await page.locator('[data-specimen-trigger="0"]').click();
  await expect(page.locator('[data-specimen-trigger="0"]')).toHaveAttribute('aria-pressed', 'true');
  expect(
    await page.locator('.specimen-image.current').evaluate((el) => getComputedStyle(el).transitionDuration),
  ).toBe('0s');
});

test('v4 scroll story and motion control', async ({ page }) => {
  await page.evaluate(() => document.querySelector('#verify')?.scrollIntoView({ block: 'center' }));
  await expect(page.locator('[data-story-visual]')).toHaveAttribute('data-active', '1');
  await expect(page.locator('[data-story-visual] [data-visual-title]')).toHaveText('Verify the assumption');
  const motion = page.locator('#motion-toggle');
  const initial = await motion.getAttribute('aria-label');
  await motion.click();
  await expect(motion).not.toHaveAttribute('aria-label', initial || '');
  await motion.click();
  await expect(motion).toHaveAttribute('aria-label', initial || '');
});

test('reflow and loaded imagery', async ({ page }) => {
  for (const [width, height] of [
    [320, 640],
    [375, 812],
    [390, 844],
    [560, 800],
    [768, 1024],
    [801, 700],
    [820, 1180],
    [1024, 768],
    [1121, 780],
    [1280, 720],
    [1440, 900],
    [1920, 1080],
  ]) {
    await page.setViewportSize({ width, height });
    const image = page.locator('.specimen-image.current img');
    await image.scrollIntoViewIfNeeded();
    await image.evaluate((el: HTMLImageElement) => el.decode());
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
      String(width),
    ).toBeLessThanOrEqual(width);
    await expect(page.locator('#join')).toBeVisible();
  }
});

test('axe WCAG A/AA checks', async ({ page }) => {
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const view of ['entry', 'consent', 'dialog']) {
      if (view === 'consent') await page.selectOption('#sample', 'demo');
      if (view === 'dialog') await page.locator('[data-panel=privacy]').first().click();
      const result = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect
        .soft(
          result.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
          view,
        )
        .toEqual([]);
      if (view === 'dialog') await page.keyboard.press('Escape');
    }
    await page.selectOption('#sample', '');
  }
});
