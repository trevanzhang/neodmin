import 'server-only';

import { auth } from '@/lib/auth';
import { requireAdminSession } from '@/lib/auth/session';
import { headers } from 'next/headers';
import type {
  AppRole,
  CreateUserPayload,
  UpdateUserPayload,
  User,
  UserFilters,
  UserMutationResponse,
  UsersResponse
} from './types';

const SORT_FIELDS = {
  name: 'name',
  role: 'role',
  created_at: 'createdAt'
} as const;

function normalizeRole(value: string | null | undefined): AppRole {
  return value
    ?.split(',')
    .map((role) => role.trim())
    .includes('admin')
    ? 'admin'
    : 'user';
}

function toUser(user: {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  role?: string | null;
  banned?: boolean | null;
  createdAt: Date;
  updatedAt: Date;
}): User {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    email_verified: user.emailVerified,
    role: normalizeRole(user.role),
    status: user.banned ? 'banned' : 'active',
    created_at: user.createdAt.toISOString(),
    updated_at: user.updatedAt.toISOString()
  };
}

function getSort(filters: UserFilters): {
  sortBy?: (typeof SORT_FIELDS)[keyof typeof SORT_FIELDS];
  sortDirection?: 'asc' | 'desc';
} {
  if (!filters.sort) return {};

  const [sort] = JSON.parse(filters.sort) as Array<{ id: string; desc: boolean }>;
  const sortBy = SORT_FIELDS[sort?.id as keyof typeof SORT_FIELDS];
  return sortBy ? { sortBy, sortDirection: sort.desc ? 'desc' : 'asc' } : {};
}

export async function getUsers(filters: UserFilters): Promise<UsersResponse> {
  await requireAdminSession();
  const page = filters.page ?? 1;
  const limit = filters.limit ?? 10;
  const offset = (page - 1) * limit;
  const roleValues = filters.roles
    ?.split(',')
    .map((value) => value.trim())
    .filter((value): value is AppRole => value === 'admin' || value === 'user');

  const response = await auth.api.listUsers({
    headers: await headers(),
    query: {
      limit,
      offset,
      ...(filters.search
        ? {
            searchValue: filters.search,
            searchField: 'name' as const,
            searchOperator: 'contains' as const
          }
        : {}),
      ...(roleValues?.length
        ? {
            filterField: 'role',
            filterValue: roleValues,
            filterOperator: 'in' as const
          }
        : {}),
      ...getSort(filters)
    }
  });

  return {
    success: true,
    total_users: response.total,
    offset,
    limit,
    users: response.users.map(toUser)
  };
}

export async function createUser(data: CreateUserPayload): Promise<UserMutationResponse> {
  await requireAdminSession();
  const requestHeaders = await headers();
  const response = await auth.api.createUser({
    headers: requestHeaders,
    body: {
      name: data.name,
      email: data.email,
      password: data.password,
      role: data.role
    }
  });

  return { success: true, user: toUser(response.user) };
}

export async function updateUser(
  id: string,
  data: UpdateUserPayload
): Promise<UserMutationResponse> {
  const session = await requireAdminSession();
  if (session.user.id === id && (data.role !== 'admin' || data.status === 'banned')) {
    throw new Error('SELF_LOCKOUT');
  }

  const response = await auth.api.adminUpdateUser({
    headers: await headers(),
    body: {
      userId: id,
      data: {
        name: data.name,
        email: data.email,
        role: data.role,
        banned: data.status === 'banned',
        ...(data.status === 'active' ? { banReason: null, banExpires: null } : {})
      }
    }
  });

  return { success: true, user: toUser(response) };
}

export async function deleteUser(id: string): Promise<UserMutationResponse> {
  const session = await requireAdminSession();
  if (session.user.id === id) {
    throw new Error('SELF_DELETE');
  }

  await auth.api.removeUser({
    headers: await headers(),
    body: { userId: id }
  });

  return { success: true };
}
