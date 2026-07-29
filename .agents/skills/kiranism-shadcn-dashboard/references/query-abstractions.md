# TanStack Query abstractions

Use TanStack Query option objects as the reusable layer. Keep server and browser query functions separate so server-only modules cannot enter a client bundle.

## Query keys

```tsx
export const invoiceKeys = {
  all: ['invoices'] as const,
  list: (filters: InvoiceFilters) =>
    [...invoiceKeys.all, 'list', filters] as const,
  detail: (id: number) => [...invoiceKeys.all, 'detail', id] as const
};
```

## Browser query options

`queries.ts` imports from `client.ts`.

```tsx
import { queryOptions } from '@tanstack/react-query';
import { getInvoices } from './client';

export function invoicesQueryOptions(filters: InvoiceFilters) {
  return queryOptions({
    queryKey: invoiceKeys.list(filters),
    queryFn: () => getInvoices(filters),
    staleTime: 60_000
  });
}
```

## Server query options

`server-queries.ts` imports from the server-only `service.ts`. It reuses the same key factory so dehydrated server state matches browser queries.

```tsx
import { queryOptions } from '@tanstack/react-query';
import { getInvoices } from './service';
import { invoiceKeys } from './queries';

export function invoicesServerQueryOptions(filters: InvoiceFilters) {
  return queryOptions({
    queryKey: invoiceKeys.list(filters),
    queryFn: () => getInvoices(filters),
    staleTime: 60_000
  });
}
```

Server Components prefetch the server options, dehydrate the cache, and render a browser consumer using the browser options.

## Mutation options

`mutations.ts` imports browser operations from `client.ts`. Shared callbacks own required data effects and return their Promise:

```tsx
import { mutationOptions } from '@tanstack/react-query';
import { getQueryClient } from '@/lib/query-client';
import { createInvoice } from './client';
import { invoiceKeys } from './queries';

export const createInvoiceMutation = mutationOptions({
  mutationFn: createInvoice,
  onSuccess: () =>
    getQueryClient().invalidateQueries({ queryKey: invoiceKeys.all })
});
```

Use the options directly:

```tsx
const mutation = useMutation(createInvoiceMutation);
```

Attach view-specific effects to the individual mutation call:

```tsx
mutation.mutate(input, {
  onError: (error) => toast.error(error.message),
  onSuccess: (invoice) => router.push(`/invoices/${invoice.id}`)
});
```

Do not spread the base options into `useMutation` and define a second `onSuccess`; that replaces the shared callback instead of composing it.

## Rules

- Query keys are shared between browser and server option files.
- Browser options never import a server service.
- Server option files never enter a client component.
- Shared mutation callbacks return/await invalidation.
- Call-level callbacks handle toast, navigation, and sheet/dialog state.
- Custom hooks may wrap options for component convenience, but options remain the reusable base.
