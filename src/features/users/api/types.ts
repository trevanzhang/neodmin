export const APP_ROLES = ['admin', 'user'] as const;
export type AppRole = (typeof APP_ROLES)[number];

export const USER_STATUSES = ['active', 'banned'] as const;
export type UserStatus = (typeof USER_STATUSES)[number];

export interface User {
  id: string;
  name: string;
  email: string;
  email_verified: boolean;
  role: AppRole;
  status: UserStatus;
  created_at: string;
  updated_at: string;
}

export interface UserFilters {
  page?: number;
  limit?: number;
  roles?: string;
  search?: string;
  sort?: string;
}

export interface UsersResponse {
  success: true;
  total_users: number;
  offset: number;
  limit: number;
  users: User[];
}

export interface CreateUserPayload {
  name: string;
  email: string;
  password: string;
  role: AppRole;
}

export interface UpdateUserPayload {
  name: string;
  email: string;
  role: AppRole;
  status: UserStatus;
}

export interface UserMutationResponse {
  success: true;
  user?: User;
}
