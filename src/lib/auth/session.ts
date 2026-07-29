import 'server-only';

import { auth } from '@/lib/auth';
import { headers } from 'next/headers';

export async function getCurrentSession() {
  return auth.api.getSession({
    headers: await headers()
  });
}

export async function requireCurrentSession() {
  const session = await getCurrentSession();
  if (!session) {
    throw new Error('UNAUTHENTICATED');
  }
  return session;
}

export function hasRole(roleValue: string | null | undefined, role: string): boolean {
  return (
    roleValue
      ?.split(',')
      .map((value) => value.trim())
      .includes(role) ?? false
  );
}

export async function requireAdminSession() {
  const session = await requireCurrentSession();
  if (!hasRole(session.user.role, 'admin')) {
    throw new Error('FORBIDDEN');
  }
  return session;
}
