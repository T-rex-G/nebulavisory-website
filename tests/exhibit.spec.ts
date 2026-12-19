import { expect, test } from '@playwright/test';

test.describe('Company cutaway', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  test('tapping each numbered path selects its reading and updates the artwork after a resize', async ({
    page,
  }) => {
    await page.goto('/company/');
    await page.evaluate(() => document.fonts.ready);
    const globe = page.locator('.boundary');
    const image = globe.locator('canvas');
    const bytes = () => image.evaluate((el) => (el as HTMLCanvasElement).toDataURL());
    await globe.tap();
    const layers = ['Evidence', 'Inference', 'Verification', 'Authority'];
    for (const index of [3, 1, 0, 2]) {
      if (index === 0) await page.setViewportSize({ width: 844, height: 390 });
      await globe.scrollIntoViewIfNeeded();
      const box = (await globe.boundingBox())!;
      const before = await bytes();
      // The diagram centers sit close to 16, 39, 61, and 84% of the hit area.
      await page.touchscreen.tap(
        box.x + box.width * 0.57,
        box.y + box.height * (0.16 + index * 0.226),
      );
      await expect(globe).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('.layers button[aria-pressed=true]')).toContainText(layers[index]);
      await expect(page.locator('.reading p:visible strong')).toHaveText(layers[index] + '.');
      await expect.poll(async () => (await bytes()) !== before).toBe(true);
    }
    await globe.press('Enter');
    await expect(page.locator('#core-key')).toBeHidden();
  });
});
