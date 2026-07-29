import 'server-only';

import { queryOptions } from '@tanstack/react-query';
import { getProductById, getProducts } from './service';
import { productKeys } from './queries';
import type { ProductFilters } from './types';

export const productsServerQueryOptions = (filters: ProductFilters) =>
  queryOptions({
    queryKey: productKeys.list(filters),
    queryFn: () => getProducts(filters)
  });

export const productByIdServerOptions = (id: number) =>
  queryOptions({
    queryKey: productKeys.detail(id),
    queryFn: () => getProductById(id)
  });
