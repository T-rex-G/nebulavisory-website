import { expect, test } from '@playwright/test';

test.describe('Company cutaway', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  test('tapping each volume selects its reading and updates the artwork after a resize', async ({
    page,
  }) => {
    await page.goto('/company/');
    await page.evaluate(() => document.fonts.ready);
    const globe = page.locator('.boundary');
    const image = globe.locator('canvas');
    const bytes = () => image.evaluate((el) => (el as HTMLCanvasElement).toDataURL());
    await globe.tap();
    const layers = ['Context', 'Inquiry', 'Checks', 'Authority'];
    for (const index of [3, 1, 0, 2]) {
      if (index === 0) await page.setViewportSize({ width: 844, height: 390 });
      await globe.scrollIntoViewIfNeeded();
      const box = (await globe.boundingBox())!;
      const before = await bytes();
      // Probe the central braid, split, cross-checks and outer shell. Each is
      // still reachable after a viewport change, independently of the buttons.
      await page.touchscreen.tap(
        box.x + box.width * [0.51, 0.51, 0.417, 0.16][index],
        box.y + box.height * [0.5, 0.333, 0.292, 0.57][index],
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

test.describe('Rest and recovery', () => {
  test.use({ reducedMotion: 'reduce' });
  test('keyboard reset returns to the original pose after opening and rotation', async ({
    page,
  }) => {
    await page.goto('/company/');
    const globe = page.locator('.boundary');
    await globe.scrollIntoViewIfNeeded();
    const pixels = () =>
      globe.locator('canvas').evaluate((el) => (el as HTMLCanvasElement).toDataURL());
    const first = await pixels();
    await globe.press('Enter');
    await page.getByRole('button', { name: 'Rotate sphere left' }).press('Space');
    await page.locator('.layers button').last().press('Enter');
    await expect.poll(async () => (await pixels()) !== first).toBe(true);
    const reset = page.getByRole('button', { name: 'Reset sphere' });
    await reset.press('Enter');
    await expect(reset).toBeFocused();
    await expect(globe).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('#core-key')).toBeHidden();
    await expect.poll(async () => (await pixels()) === first).toBe(true);
    await globe.press('Enter');
    await expect(page.locator('.layers button').first()).toHaveAttribute('aria-pressed', 'true');
  });
});

test('opening from a scrolled portrait tablet keeps the sphere and reading together', async ({
  page,
}) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.goto('/company/');
  await page.evaluate(() => document.fonts.ready);
  const globe = page.locator('.boundary');
  await expect(globe).toBeVisible();
  await globe.evaluate((el) =>
    window.scrollBy({ top: el.getBoundingClientRect().top + 58, behavior: 'instant' }),
  );
  expect((await globe.boundingBox())!.y).toBeLessThan(0);
  await page.locator('.toggle-core').click();
  await expect(page.locator('#core-key')).toBeInViewport({ ratio: 0.99 });
  await expect(globe).toBeInViewport({ ratio: 0.99 });
  await page.locator('.layers button').nth(2).press('Enter');
  await expect(page.locator('.reading p:visible')).toBeInViewport({ ratio: 0.99 });
  await expect(globe).toBeInViewport({ ratio: 0.99 });
});

test('inspection follows the projected relationship even when the cutaway turns', async ({
  page,
}) => {
  await page.goto('/company/');
  const globe = page.locator('.boundary');
  await globe.press('Enter');
  await globe.press('ArrowLeft');
  await globe.scrollIntoViewIfNeeded();
  const box = (await globe.boundingBox())!;
  for (const [index, x, y] of [
    [3, 0.8, 0.4],
    [2, 0.55, 0.278],
    [1, 0.55, 0.625],
    [0, 0.51, 0.458],
  ]) {
    await page.mouse.click(box.x + box.width * x, box.y + box.height * y);
    await expect(page.locator('.layers button').nth(index)).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.reading p:visible')).toHaveCount(1);
  }
  await page.locator('.toggle-core').press('Enter');
  await expect(page.locator('#core-key')).toBeHidden();
});

test.describe('Still illustration', () => {
  test.use({ javaScriptEnabled: false });
  test('all relationships are readable without Canvas or script', async ({ page }) => {
    await page.goto('/company/');
    await expect(page.locator('.still')).toBeVisible();
    await expect(page.locator('.boundary:visible, .sphere-controls:visible')).toHaveCount(0);
    const guide = page.locator('.explorer details');
    await guide.locator('summary').press('Enter');
    await expect(guide.locator('li:visible')).toHaveCount(4);
    for (const name of ['Context', 'Inquiry', 'Checks', 'Authority']) {
      await expect(guide).toContainText(name);
    }
  });
});
