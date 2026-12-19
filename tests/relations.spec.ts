import { expect, test } from '@playwright/test';

test('each relationship on the map follows its named discipline and returns focus to the active pin', async ({
  page,
}) => {
  await page.goto('/technology/');
  const pins = page.locator('.pins button');
  const destinations = [
    [1, 2],
    [2, 4],
    [3, 5],
    [0, 4],
    [1, 5],
    [4, 2],
  ];
  for (const [from, pair] of destinations.entries()) {
    for (const [edge, to] of pair.entries()) {
      await pins.nth(from).click();
      const links = page.locator('.readout article:visible .connections button');
      const link = links.nth(edge);
      await expect(link).toHaveAttribute('aria-controls', 'area-' + to);
      if (edge === 0) await link.press('Enter');
      else await link.click();
      await expect(pins.nth(to)).toBeFocused();
      await expect(pins.nth(to)).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('.readout article:visible')).toHaveId('area-' + to);
      await expect(page.locator('.wheel .links[data-lit=yes] polygon')).toHaveCount(2);
    }
  }
});

test('the static and animated chapters each expose a single equivalent description', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const figures = page.locator('#story').getByRole('img');
  await expect(figures).toHaveCount(4);
  const descriptions = await figures.evaluateAll((items) =>
    items.map((item) => item.getAttribute('aria-label') ?? ''),
  );
  for (const [index, word] of ['credential', 'decoy', 'policy', 'dependency'].entries()) {
    expect(descriptions[index]).toContain(word);
  }
  const reading = page.locator('.animated-reading:visible');
  await expect(reading).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(page.locator('.stage')).toBeVisible();
  await expect(figures).toHaveCount(0);
  await expect(reading).toHaveText(descriptions);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(figures).toHaveCount(4);
  await expect(reading).toHaveCount(0);
});
