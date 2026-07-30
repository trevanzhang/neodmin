import { expect, test } from '@playwright/test';

test('anonymous requests are rejected at dashboard and API boundaries', async ({
  page,
  request
}) => {
  const healthResponse = await request.get('/api/health');
  expect(healthResponse.status()).toBe(200);
  expect(healthResponse.headers()['cache-control']).toContain('no-store');
  expect(healthResponse.headers()['x-content-type-options']).toBe('nosniff');
  await expect(healthResponse.json()).resolves.toMatchObject({
    status: 'ok',
    checks: { database: 'ok' }
  });

  const productsResponse = await request.get('/api/products');
  expect(productsResponse.status()).toBe(401);
  await expect(productsResponse.json()).resolves.toMatchObject({
    success: false,
    message: 'Authentication is required'
  });

  const usersResponse = await request.get('/api/users');
  expect(usersResponse.status()).toBe(401);

  await page.goto('/en/dashboard/product');
  await expect(page).toHaveURL(/\/en\/auth\/sign-in$/);
});
