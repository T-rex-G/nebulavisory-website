import { expect, test } from '@playwright/test';

test('dependency illustration links to the right application and research examples', async ({
  page,
}) => {
  for (const [i, [area, topic]] of [
    ['software', 'adversarial'],
    ['infrastructure', 'defense'],
    ['decision', 'assurance'],
    ['agents', 'autonomy'],
  ].entries()) {
    await page.goto('/technology/');
    if (area === 'agents') {
      await page.locator('.tech a').click();
      await expect(page.locator('#applications h2')).toBeInViewport();
    } else {
      const pin = page.locator('.pins button').nth(i);
      await pin.press('Enter');
      await expect(pin).toHaveAttribute('aria-controls', 'area-' + i);
      const link = page.locator('.readout article:visible a');
      await expect(link).toHaveAttribute('href', '#' + area);
      await link.click();
      await expect(page.locator('#' + area)).toBeInViewport();
    }
    await page.locator('#' + area + ' a[href="/research/#' + topic + '"]').click();
    const target = page.locator('#' + topic);
    await expect(target.locator('details')).toHaveJSProperty('open', true);
    await expect(target.locator('figcaption')).toBeVisible();
    await expect(target.locator('img')).toHaveJSProperty('naturalWidth', 720);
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
