import { apiClient } from '@/lib/api-client';
import type {
  CreateUserPayload,
  UpdateUserPayload,
  UserFilters,
  UserMutationResponse,
  UsersResponse
} from './types';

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

export function createUser(data: CreateUserPayload): Promise<UserMutationResponse> {
  return apiClient('/users', {
    method: 'POST',
    body: JSON.stringify(data)
  });
}

export function updateUser(id: string, data: UpdateUserPayload): Promise<UserMutationResponse> {
  return apiClient(`/users/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  });
}

export function deleteUser(id: string): Promise<UserMutationResponse> {
  return apiClient(`/users/${encodeURIComponent(id)}`, { method: 'DELETE' });
}
