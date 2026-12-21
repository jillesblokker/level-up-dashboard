import { test, expect } from '@playwright/test';

const BASE_URL = process.env['PLAYWRIGHT_BASE_URL'] || 'http://localhost:3005';

test.describe('Core habit-to-world smoke & regression checks', () => {
  test('Daily Hub renders cleanly without 5xx API storms, 405 history errors, or uncaught exceptions', async ({ page }) => {
    const serverErrors: string[] = [];
    const methodErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('response', (res) => {
      if (res.url().includes('/api/') && res.status() >= 500) {
        serverErrors.push(`${res.status()} ${res.url()}`);
      }
      if (res.url().includes('/api/quests/history') && res.status() === 405) {
        methodErrors.push(`${res.status()} ${res.url()}`);
      }
    });
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    await page.goto(`${BASE_URL}/daily-hub`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);

    expect(serverErrors.length).toBeLessThan(3);
    expect(methodErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('Quests API history endpoint never returns 405 Method Not Allowed', async ({ request }) => {
    const res = await request.get(`${BASE_URL}/api/quests/history?days=7`);
    expect(res.status()).not.toBe(405);
    expect([200, 401]).toContain(res.status());
  });

  test('Quests view handles malformed quest items without crashing on name.toLowerCase', async ({ page }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    await page.route('**/api/quests', async (route) => {
      if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify([
            {
              id: 'e2e-partial-quest',
              title: 'Morning stretch',
              category: 'might',
              difficulty: 'easy',
              xp: 25,
              gold: 10,
              completed: false,
            },
          ]),
        });
        return;
      }
      await route.continue();
    });

    await page.goto(`${BASE_URL}/quests`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1200);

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

  test('404 page renders plain, actionable recovery copy', async ({ page }) => {
    await page.goto(`${BASE_URL}/this-route-does-not-exist-e2e`, { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { name: /Page not found/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Go to daily hub/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Go back/i })).toBeVisible();
  });
});
