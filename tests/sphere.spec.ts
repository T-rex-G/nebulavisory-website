import { expect, test, type Page } from '@playwright/test';

async function company(page: Page) {
  await page.goto('/company/');
  await page.evaluate(() => document.fonts.ready);
  const sphere = page.locator('.boundary');
  const canvas = sphere.locator('canvas');
  await expect(sphere).toBeVisible();
  await sphere.scrollIntoViewIfNeeded();
  await expect
    .poll(() => canvas.evaluate((node: HTMLCanvasElement) => node.width))
    .toBeGreaterThan(100);
  await expect(sphere).toHaveAttribute('aria-pressed', 'false');
  const pixels = () => canvas.evaluate((node: HTMLCanvasElement) => node.toDataURL());
  return { sphere, canvas, pixels };
}

test('arrows rotate the closed sphere and each exposed layer has an exclusive selection', async ({
  page,
}) => {
  const { sphere, canvas, pixels } = await company(page);
  // Verify the projected shell, split and connecting material independently
  // of text state and image hashes. A resized empty canvas has a new hash.
  const coverage = () =>
    canvas.evaluate((el: HTMLCanvasElement) => {
      const { width, height } = el;
      const rgba = el.getContext('2d')!.getImageData(0, 0, width, height).data;
      const bands = [0, 0, 0, 0, 0];
      for (let i = 0; i < rgba.length; i += 4) {
        const band = Math.floor((((i / 4) % width) * 5) / width);
        if (rgba[i] > 180 && rgba[i + 3] > 80) bands[band]++;
      }
      return bands.map((points) => points > 500);
    });
  await expect.poll(coverage).toEqual([false, true, true, true, false]);
  const key = page.locator('#core-key');
  const intro = page.locator('.introduction p').first();
  await expect(intro).toBeVisible();
  await sphere.focus();
  for (const direction of ['ArrowRight', 'ArrowLeft']) {
    const before = await pixels();
    await sphere.press(direction);
    await expect.poll(async () => (await pixels()) !== before).toBe(true);
    await expect(sphere).toHaveAttribute('aria-pressed', 'false');
    await expect(key).toBeHidden();
  }
  await sphere.click();
  await expect(sphere).toHaveAttribute('aria-pressed', 'true');
  await expect(key).toBeVisible();
  await expect.poll(coverage).toEqual([true, true, true, true, true]);
  const layers = page.locator('.layers button');
  const active = page.locator('.layers button[aria-pressed="true"]');
  await expect(layers).toHaveCount(4);
  await expect(active).toHaveCount(1);
  for (const index of [1, 2, 3, 0]) {
    const layer = layers.nth(index);
    if (index % 2) await layer.click();
    else await layer.press('Space');
    await expect(layer).toHaveAttribute('aria-pressed', 'true');
    await expect(active).toHaveCount(1);
    await expect(intro).toBeVisible();
  }
  await page.locator('.toggle-core').click();
  await expect(sphere).toHaveAttribute('aria-pressed', 'false');
  await expect(key).toBeHidden();
  await expect.poll(coverage).toEqual([false, true, true, true, false]);
  await expect(intro).toBeVisible();
});

test('synthetic context events switch to the still and restore the open sphere', async ({
  page,
}) => {
  const { sphere, canvas } = await company(page);
  const still = page.locator('.still');
  await sphere.click();
  await expect(sphere).toHaveAttribute('aria-pressed', 'true');
  await canvas.dispatchEvent('contextlost', { bubbles: false, cancelable: true });
  await expect(sphere).toBeHidden();
  await expect(still).toBeVisible();
  await canvas.dispatchEvent('contextrestored', { bubbles: false, cancelable: false });
  await expect(sphere).toBeVisible();
  await expect(still).toBeHidden();
  await expect(sphere).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#core-key')).toBeVisible();
  await page.locator('.toggle-core').click();
  await expect(sphere).toHaveAttribute('aria-pressed', 'false');
});

test('a horizontal mouse drag rotates without opening or swallowing the next click', async ({
  page,
}) => {
  const { sphere, pixels } = await company(page);
  const box = (await sphere.boundingBox())!;
  const y = box.y + box.height / 2;
  await page.mouse.move(box.x + box.width * 0.25, y);
  const before = await pixels();
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.75, y, { steps: 9 });
  await page.mouse.up();
  await expect.poll(async () => (await pixels()) !== before).toBe(true);
  await expect(sphere).toHaveAttribute('aria-pressed', 'false');
  await sphere.click();
  await expect(sphere).toHaveAttribute('aria-pressed', 'true');
});

test.describe('mobile pointer gestures', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

  test('touch rotation controls and tap, with a native drag and scroll via CDP in Chromium', async ({
    page,
    browserName,
  }) => {
    const { sphere, pixels } = await company(page);
    await expect(sphere).toHaveCSS('touch-action', 'pan-y pinch-zoom');
    const box = (await sphere.boundingBox())!;
    const before = await pixels();
    if (browserName === 'chromium') {
      const cdp = await page.context().newCDPSession(page);
      try {
        for (let step = 0; step <= 9; step++) {
          const x = box.x + box.width * (0.25 + step / 16);
          const y = box.y + box.height / 2;
          await cdp.send('Input.dispatchTouchEvent', {
            type: step === 0 ? 'touchStart' : step === 9 ? 'touchEnd' : 'touchMove',
            touchPoints: step === 9 ? [] : [{ x, y }],
          });
          // Space out physical gesture samples instead of issuing a burst of CDP events.
          if (step < 9) await page.waitForTimeout(48);
        }
      } finally {
        await cdp.detach();
      }
      await expect.poll(async () => (await pixels()) !== before).toBe(true);
      await page.waitForTimeout(700); // A separate gesture after the drag has ended.
    } else {
      await page.getByRole('button', { name: 'Rotate sphere right' }).tap();
      await expect.poll(async () => (await pixels()) !== before).toBe(true);
    }
    await expect(sphere).toHaveAttribute('aria-pressed', 'false');
    await sphere.tap();
    await expect(sphere).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#core-key')).toBeVisible();
    if (browserName === 'chromium') {
      await page.locator('.toggle-core').tap();
      await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
      const start = await sphere.boundingBox();
      const cdp = await page.context().newCDPSession(page);
      try {
        for (let n = 0; n <= 8; n++) {
          await cdp.send('Input.dispatchTouchEvent', {
            type: n === 0 ? 'touchStart' : n === 8 ? 'touchEnd' : 'touchMove',
            touchPoints:
              n === 8
                ? []
                : [{ x: start!.x + start!.width / 2, y: start!.y + start!.height * 0.68 - 20 * n }],
          });
          await page.waitForTimeout(40);
        }
        await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(50);
        await expect(sphere).toHaveAttribute('aria-pressed', 'false');
      } finally {
        await cdp.detach();
      }
    }
  });
});
