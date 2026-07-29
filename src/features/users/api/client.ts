import { apiClient } from '@/lib/api-client';
import type { UserFilters, UserMutationPayload, UsersResponse } from './types';

function toSearchParams(filters: UserFilters) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined) params.set(key, String(value));
  }
  return params;
}

export function getUsers(filters: UserFilters): Promise<UsersResponse> {
  return apiClient(`/users?${toSearchParams(filters)}`);
}

export function createUser(data: UserMutationPayload) {
  return apiClient('/users', {
    method: 'POST',
    body: JSON.stringify(data)
  });
}

export function updateUser(id: number, data: UserMutationPayload) {
  return apiClient(`/users/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  });
}

export function deleteUser(id: number) {
  return apiClient(`/users/${id}`, { method: 'DELETE' });
}
