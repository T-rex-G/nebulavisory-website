import { expect, test } from '@playwright/test';

test('build selection changes the evidence independently of the inspection step', async ({
  page,
}) => {
  await page.goto('/technology/');
  const builds = page.getByRole('group', { name: 'Choose a build' }).getByRole('button');
  const steps = page
    .getByRole('group', { name: 'Explore the dependency example' })
    .getByRole('button');
  const carriage = page.locator('.carriage');
  const position = () => carriage.evaluate((el) => getComputedStyle(el).transform);
  await expect(builds).toHaveText(['Web', 'Worker']);
  const positions = new Set<string>();
  for (const [i, pair] of [
    ['A possible route', 'A shared dependency'],
    ['A reachable function', 'A different revision'],
    ['A restriction to check', 'A new question'],
  ].entries()) {
    await steps.nth(i).press('Enter');
    for (const [j, title] of pair.entries()) {
      await builds.first().press(j === 0 ? 'Home' : 'End');
      await expect(builds.nth(j)).toBeFocused();
      await expect(builds.nth(j)).toHaveAttribute('aria-pressed', 'true');
      await expect(builds.nth(1 - j)).toHaveAttribute('aria-pressed', 'false');
      await expect(steps.nth(i)).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('.result:visible h2')).toHaveText(title);
      positions.add(await position());
    }
  }
  expect(positions.size).toBe(6);
  await builds.last().press('ArrowRight');
  await expect(builds.first()).toBeFocused();
  await expect(page.locator('.result:visible h2')).toHaveText('A restriction to check');
});

test.describe('static release comparison', () => {
  test.use({ javaScriptEnabled: false });
  test('all release outcomes and permission checks stay legible without scripting', async ({
    page,
  }) => {
    await page.goto('/technology/');
    await expect(page.locator('.build-options')).toBeHidden();
    await expect(page.locator('.result:visible')).toHaveCount(6);
    await expect(page.locator('#area-1')).toContainText('A different revision');
    await expect(page.locator('#area-1')).toContainText('A reachable function');
    await expect(page.locator('#decision dl:visible')).toHaveCount(3);
    await expect(page.locator('#decision')).toContainText('Change blocked');
  });
});

test('the export example changes only when a draft is requested, and can be reversed', async ({
  page,
}) => {
  const files: string[] = [];
  page.on('request', (r) => {
    if (r.url().includes('/art/limited')) files.push(new URL(r.url()).pathname);
  });
  await page.goto('/technology/');
  const action = page.getByRole('button', { name: 'Exclude private note' });
  const copy = page.locator('#case-reading');
  await expect(copy).toContainText('EMBER, appears in the public report');
  expect(files).toHaveLength(0);
  await action.press('Space');
  await expect(page.locator('.print.filtered .revision img')).toBeVisible();
  await expect(copy).toContainText('The draft keeps Transit and omits EMBER');
  expect(files).toContain(
    page.viewportSize()!.width <= 740 ? '/art/limited-small.webp' : '/art/limited.webp',
  );
  await action.press('Space');
  await expect(page.locator('.print.filtered')).toHaveCount(0);
  await expect(action).toHaveAttribute('aria-pressed', 'false');
  await expect(copy).toContainText('EMBER, appears in the public report');
  await expect(action).toBeFocused();
});

test('a missing draft keeps the original evidence and allows retry', async ({ page }) => {
  await page.route('**/art/limited*.webp', (r) => r.abort());
  await page.goto('/technology/');
  const action = page.getByRole('button', { name: 'Exclude private note' });
  await action.click();
  await expect(page.locator('#case-reading')).toContainText('did not load');
  await expect(action).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('.print.filtered')).toHaveCount(0);
  await page.unroute('**/art/limited*.webp');
  await action.click();
  await expect(page.locator('#case-reading')).toContainText('The draft keeps Transit');
});

test('failed selection of a larger draft after rotation restores the original example', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/technology/');
  await page.locator('.exclude').click();
  await expect(page.locator('.print.filtered')).toHaveCount(1);
  await page.route('**/art/limited.webp', (r) => r.abort());
  await page.setViewportSize({ width: 1024, height: 768 });
  await expect(page.locator('#case-reading')).toContainText('did not load');
  await expect(page.locator('.exclude')).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('.revision')).toHaveCount(0);
});
