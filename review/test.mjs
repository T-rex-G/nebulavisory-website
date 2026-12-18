// Verify the internal fixture without starting a public build or using test inboxes.
import { once } from 'node:events';
import { chromium, firefox, webkit, expect } from '@playwright/test';
import { fixtures } from './serve.mjs';

const server = fixtures(0);
try {
  await once(server, 'listening');
  const origin = 'http://127.0.0.1:' + server.address().port;
  for (const engine of [chromium, firefox, webkit]) {
    const browser = await engine.launch(
      engine === chromium ? { executablePath: process.env.CHROMIUM_PATH } : {},
    );
    try {
      const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
      const faults = [];
      page.on('pageerror', (e) => faults.push(e.message));
      page.on('request', (r) => {
        if (new URL(r.url()).origin !== origin || r.method() !== 'GET') faults.push(r.url());
      });
      const response = await page.goto(origin);
      expect(response.headers()['content-security-policy']).toContain("connect-src 'none'");
      const el = (s) => page.locator('#' + s);
      const start = async (name) => {
        await el('sample').selectOption(name);
        await el('optin').check();
        await el('join').click();
        await expect(el('join')).toBeDisabled();
      };
      await el('launch').click();
      await expect(page.locator('form,textarea,input:not([type=checkbox])')).toHaveCount(0);
      await el('join').click();
      await expect(el('sample')).toBeFocused();
      await el('sample').selectOption('invalid');
      await el('join').click();
      await expect(el('error')).toContainText('complete');
      await el('sample').selectOption('demo');
      await el('join').click();
      await expect(el('optin')).toBeFocused();
      await start('demo');
      await page.keyboard.press('Escape');
      await expect(el('launch')).toBeFocused();
      await el('launch').click();
      await page.waitForTimeout(950);
      await expect(el('entry')).toBeVisible();
      for (const [name, state] of [
        ['demo', 'Confirmation pending'],
        ['duplicate', 'Confirmation pending'],
        ['outage', 'Waitlist unavailable'],
        ['quota', 'Daily limit reached'],
      ]) {
        await expect(el('sample')).toHaveValue('');
        await expect(el('optin')).not.toBeChecked();
        await start(name);
        await expect(el('state')).toHaveText(state);
        await el('action').click();
        if (state === 'Confirmation pending') {
          await expect(el('state')).toHaveText('Subscription confirmed');
          await el('action').click();
          await expect(el('state')).toHaveText('Unsubscribed');
          await el('reset').click();
        }
      }
      await expect(el('sample')).toHaveValue('');
      expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0);
      expect(await page.context().cookies()).toEqual([]);
      expect(faults).toEqual([]);
      console.log(engine.name(), 'fixture checks passed');
    } finally {
      await browser.close();
    }
  }
} finally {
  server.close();
}
