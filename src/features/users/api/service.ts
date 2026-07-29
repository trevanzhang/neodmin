// ============================================================
// User Service — server-side Data Access Layer
// ============================================================
// Server Components and Route Handlers call this module directly.
// Browser queries and mutations use client.ts, which calls the Route Handlers.
//
// Pick your pattern and replace the function bodies below:
//
// Replace the mock calls below with your ORM or upstream API. Keep this module
// server-only so RSC prefetching never makes an HTTP request back into this app.
//
// Current: Mock (in-memory fake data for demo/prototyping)
// ============================================================

import 'server-only';

import { fakeUsers } from '@/constants/mock-api-users';
import type { UserFilters, UsersResponse, UserMutationPayload } from './types';

export async function getUsers(filters: UserFilters): Promise<UsersResponse> {
  return fakeUsers.getUsers(filters);
}

export async function createUser(data: UserMutationPayload) {
  return fakeUsers.createUser(data);
}

export async function updateUser(id: number, data: UserMutationPayload) {
  return fakeUsers.updateUser(id, data);
}

export async function deleteUser(id: number) {
  return fakeUsers.deleteUser(id);
}
