import { test, expect } from '@playwright/test';

const BASE_URL = process.env['PLAYWRIGHT_BASE_URL'] || 'http://localhost:3005';

test.describe('Core habit-to-world smoke & regression checks', () => {
  test('Daily Hub renders cleanly without 5xx API storms or uncaught exceptions', async ({ page }) => {
    const serverErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('response', (res) => {
      if (res.url().includes('/api/') && res.status() >= 500) {
        serverErrors.push(`${res.status()} ${res.url()}`);
      }
    });
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    await page.goto(`${BASE_URL}/daily-hub`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);

    expect(serverErrors.length).toBeLessThan(3);
    expect(pageErrors).toEqual([]);
  });

  test('Core pages have zero horizontal overflow on iPhone viewport (390x844)', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });

    for (const route of ['/kingdom', '/quests', '/market', '/realm', '/achievements']) {
      await page.goto(`${BASE_URL}${route}`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(900);

      const hasHorizontalOverflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > document.documentElement.clientWidth + 4;
      });
      expect(hasHorizontalOverflow, `Horizontal overflow detected on ${route}`).toBe(false);
    }
  });

  test('Character, Social, and Dungeon pages render without uncaught runtime crashes', async ({ page }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    for (const route of ['/character', '/social', '/dungeon']) {
      await page.goto(`${BASE_URL}${route}`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(900);
    }

    expect(pageErrors).toEqual([]);
  });
});
