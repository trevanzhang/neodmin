import { expect, test as setup } from '@playwright/test';
import type { UsersResponse } from '../src/features/users/api/types';
import { dirname } from 'node:path';
import { mkdir } from 'node:fs/promises';

const adminAuthFile = 'playwright/.auth/admin.json';
const userAuthFile = 'playwright/.auth/user.json';
const userEmail = 'user@example.com';
const userPassword = 'UserPassword123!';

setup('authenticate as the seeded administrator', async ({ page }) => {
  await page.goto('/en/auth/sign-in');

  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
  await expect(page.getByLabel('Email')).toBeVisible();
  await page.getByLabel('Email').fill('admin@example.com');
  await page.getByLabel('Password').fill('ChangeMe123!');
  const adminSignInResponsePromise = page.waitForResponse((response) =>
    response.url().includes('/api/auth/sign-in/email')
  );
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  const adminSignInResponse = await adminSignInResponsePromise;
  expect(
    adminSignInResponse.ok(),
    `Administrator sign-in failed: ${await adminSignInResponse.text()}`
  ).toBe(true);

  await expect(page).toHaveURL(/\/en\/dashboard\/overview$/);
  await expect(page.getByRole('link', { name: 'Open Neodmin dashboard' })).toBeVisible();

  await mkdir(dirname(adminAuthFile), { recursive: true });
  await page.context().storageState({ path: adminAuthFile });

  const usersResponse = await page.request.get('/api/users', {
    params: { page: 1, limit: 100 }
  });
  expect(usersResponse.ok()).toBe(true);
  const users = (await usersResponse.json()) as UsersResponse;
  if (!users.users.some((user) => user.email === userEmail)) {
    const createResponse = await page.request.post('/api/users', {
      data: {
        name: 'E2E Standard User',
        email: userEmail,
        password: userPassword,
        role: 'user'
      }
    });
    expect(
      createResponse.status(),
      `Standard-user creation failed: ${await createResponse.text()}`
    ).toBe(201);
  }

  await page.context().clearCookies();
  await page.goto('/en/auth/sign-in');
  await page.getByLabel('Email').fill(userEmail);
  await page.getByLabel('Password').fill(userPassword);
  const userSignInResponsePromise = page.waitForResponse((response) =>
    response.url().includes('/api/auth/sign-in/email')
  );
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  const userSignInResponse = await userSignInResponsePromise;
  expect(
    userSignInResponse.ok(),
    `Standard-user sign-in failed: ${await userSignInResponse.text()}`
  ).toBe(true);

  await expect(page).toHaveURL(/\/en\/dashboard\/overview$/);
  await page.context().storageState({ path: userAuthFile });
});
