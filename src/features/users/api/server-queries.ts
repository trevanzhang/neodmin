import 'server-only';

import { queryOptions } from '@tanstack/react-query';
import { getUsers } from './service';
import { userKeys } from './queries';
import type { UserFilters } from './types';

export const usersServerQueryOptions = (filters: UserFilters) =>
  queryOptions({
    queryKey: userKeys.list(filters),
    queryFn: () => getUsers(filters)
  });
