import { expect, test } from '@playwright/test';

test('standard users can use Products but cannot manage accounts', async ({ page, request }) => {
  const productsResponse = await request.get('/api/products');
  expect(productsResponse.status()).toBe(200);

  const usersResponse = await request.get('/api/users');
  expect(usersResponse.status()).toBe(403);

  const createUserResponse = await request.post('/api/users', {
    data: {
      name: 'Unauthorized User',
      email: 'unauthorized@example.com',
      password: 'Unauthorized123!',
      role: 'user'
    }
  });
  expect(createUserResponse.status()).toBe(403);

  await page.goto('/en/dashboard/users');
  await expect(page).toHaveURL(/\/en\/dashboard\/overview$/);
  await expect(page.getByRole('link', { name: 'Users' })).toHaveCount(0);
});
