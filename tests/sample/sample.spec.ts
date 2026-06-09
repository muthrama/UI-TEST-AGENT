import { expect, test } from '@playwright/test';

test('TS-00-TC-01 - sample smoke renders expected heading', async ({ page }) => {
  // Keep sample deterministic and offline so fresh setup does not depend on external apps.
  await page.setContent('<main><h1>Playwright AI Template Ready</h1></main>');
  await expect(page.getByRole('heading', { name: 'Playwright AI Template Ready' })).toBeVisible();
});
