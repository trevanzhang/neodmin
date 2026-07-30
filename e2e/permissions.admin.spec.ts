import { expect, test } from '@playwright/test';
import type { UsersResponse } from '../src/features/users/api/types';

test('administrator self-lockout protections are enforced by the API', async ({ request }) => {
  const usersResponse = await request.get('/api/users', {
    params: { page: 1, limit: 100 }
  });
  expect(usersResponse.status()).toBe(200);
  const users = (await usersResponse.json()) as UsersResponse;
  const admin = users.users.find((user) => user.email === 'admin@example.com');
  expect(admin).toBeDefined();

  const updateResponse = await request.put(`/api/users/${admin!.id}`, {
    data: {
      name: admin!.name,
      email: admin!.email,
      role: 'user',
      status: 'active'
    }
  });
  expect(updateResponse.status()).toBe(400);
  await expect(updateResponse.json()).resolves.toMatchObject({
    success: false,
    message: 'You cannot ban yourself or remove your own admin role'
  });

  const deleteResponse = await request.delete(`/api/users/${admin!.id}`);
  expect(deleteResponse.status()).toBe(400);
  await expect(deleteResponse.json()).resolves.toMatchObject({
    success: false,
    message: 'You cannot delete your own account'
  });
});
