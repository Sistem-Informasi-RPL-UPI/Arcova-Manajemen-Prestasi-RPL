
import { test as setup, expect } from '@playwright/test';

setup('Login SSO Admin Arcova', async ({ page }) => {
  await page.goto('/');

  console.log('Silakan login ke Arcova menggunakan SSO.');

  await page.pause();

  await expect(page).not.toHaveURL(/login/i);

  await page.context().storageState({
    path: 'playwright/.auth/admin.json',
  });
});
