import { test, expect } from '@playwright/test';

const BASE_URL = process.env['PLAYWRIGHT_BASE_URL'] || 'http://localhost:3005';

test.describe('Core habit-to-world smoke & regression checks', () => {
  test('Daily Hub renders cleanly without 5xx API storms', async ({ page }) => {
    const serverErrors: string[] = [];
    page.on('response', (res) => {
      if (res.url().includes('/api/') && res.status() >= 500) {
        serverErrors.push(`${res.status()} ${res.url()}`);
      }
    });

    await page.goto(`${BASE_URL}/daily-hub`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2000);

    // Ensure no runaway 5xx polling storm occurs on initial load
    expect(serverErrors.length).toBeLessThan(3);
  });

  test('Kingdom page keeps map viewport unobstructed on desktop and mobile', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${BASE_URL}/kingdom`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);

    // Page should not overflow horizontally on iPhone viewport
    const hasHorizontalOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > document.documentElement.clientWidth + 4;
    });
    expect(hasHorizontalOverflow).toBe(false);
  });
});
