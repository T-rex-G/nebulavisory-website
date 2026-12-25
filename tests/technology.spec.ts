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
