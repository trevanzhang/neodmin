'use client';

import { authClient } from '@/lib/auth-client';
import type { NavGroup, NavItem } from '@/types';
import { useMemo } from 'react';

function getRoles(roleValue: string | null | undefined): Set<string> {
  return new Set(
    roleValue
      ?.split(',')
      .map((role) => role.trim())
      .filter(Boolean) ?? []
  );
}

function canAccess(item: NavItem, roles: Set<string>): boolean {
  return !item.access || item.access.roles.some((role) => roles.has(role));
}

function filterItems(items: NavItem[], roles: Set<string>): NavItem[] {
  return items
    .filter((item) => canAccess(item, roles))
    .map((item) => ({
      ...item,
      ...(item.items ? { items: filterItems(item.items, roles) } : {})
    }))
    .filter((item) => item.url !== '#' || (item.items?.length ?? 0) > 0);
}

export function useFilteredNavItems(items: NavItem[]) {
  const { data: session } = authClient.useSession();
  const roleValue = session?.user.role;
  return useMemo(() => filterItems(items, getRoles(roleValue)), [items, roleValue]);
}

export function useFilteredNavGroups(groups: NavGroup[]) {
  const { data: session } = authClient.useSession();
  const roleValue = session?.user.role;
  return useMemo(
    () =>
      groups
        .map((group) => ({ ...group, items: filterItems(group.items, getRoles(roleValue)) }))
        .filter((group) => group.items.length > 0),
    [groups, roleValue]
  );
}
