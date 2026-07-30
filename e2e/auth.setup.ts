import { expect, test as setup } from '@playwright/test';
import { dirname } from 'node:path';
import { mkdir } from 'node:fs/promises';

const authFile = 'playwright/.auth/admin.json';

setup('authenticate as the seeded administrator', async ({ page }) => {
  await page.goto('/en/auth/sign-in');

  await expect(page.getByLabel('Email')).toBeVisible();
  await page.getByLabel('Email').fill('admin@example.com');
  await page.getByLabel('Password').fill('ChangeMe123!');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();

  await expect(page).toHaveURL(/\/en\/dashboard\/overview$/);
  await expect(page.getByRole('link', { name: 'Open Neodmin dashboard' })).toBeVisible();

  await mkdir(dirname(authFile), { recursive: true });
  await page.context().storageState({ path: authFile });
});
