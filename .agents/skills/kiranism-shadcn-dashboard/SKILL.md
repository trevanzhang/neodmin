---
name: kiranism-shadcn-dashboard
description: |
  Guide for building full-stack features, localized pages, tables, forms, themes, API routes, repositories, and navigation in this Next.js 16 shadcn admin starter. Use for dashboard, feature, persistence, sidebar, or cleanup work.
---

# Dashboard Development Guide

Read the repository `AGENTS.md` first. It is the canonical source for versions, commands, boundaries, and conventions. This skill adds a short implementation checklist and routes to detailed references.

## Locations

| Concern                | Location                                          |
| ---------------------- | ------------------------------------------------- |
| Localized page         | `src/app/[locale]/dashboard/<name>/page.tsx`      |
| API Route Handler      | `src/app/api/<name>/route.ts`                     |
| Feature                | `src/features/<name>/`                            |
| Shared contracts       | `src/features/<name>/api/types.ts`                |
| API validation         | `src/features/<name>/api/schemas.ts`              |
| Server domain layer    | `src/features/<name>/api/service.ts`              |
| Database repository    | `src/features/<name>/api/repository.ts`           |
| Database infrastructure | `src/lib/database/`                               |
| Browser HTTP client    | `src/features/<name>/api/client.ts`               |
| Server query options   | `src/features/<name>/api/server-queries.ts`       |
| Browser query options  | `src/features/<name>/api/queries.ts`              |
| Mutation options       | `src/features/<name>/api/mutations.ts`            |
| Components             | `src/features/<name>/components/`                 |
| Navigation             | `src/config/nav-config.ts`                        |
| Messages               | `messages/en.json`, `messages/zh.json`            |
| Icons                  | `src/components/icons.tsx`                        |
| Search params          | `src/lib/searchparams.ts`                         |
| Cleanup                | `scripts/cleanup.js`, `scripts/cleanup-templates` |

## New feature sequence

1. Define entity, filter, response, and mutation payload types in `api/types.ts`.
2. Define Zod schemas in `api/schemas.ts`; reuse them in Route Handlers.
3. Add an application migration and `api/repository.ts` when persistence is required.
4. Add a server-only `api/service.ts` for authorization and domain orchestration.
5. Add Route Handlers under `src/app/api/<name>/` and validate params, IDs, content type, and payloads.
6. Add `api/client.ts` for browser HTTP calls.
7. Add `api/server-queries.ts` for RSC prefetching.
8. Add browser `api/queries.ts` and `api/mutations.ts`.
9. Build components and a localized page under `src/app/[locale]/dashboard`.
10. Add navigation, English/Chinese messages, and centrally registered icons.
11. Run `bun run check` and `bun run build`.

## Boundary

```text
Client component -> client.ts -> Route Handler -> service.ts -> repository/backend
Server component -> server-queries.ts -> service.ts -> repository/backend
```

Never import `service.ts`, a repository, or database infrastructure into a
client component, browser query, or mutation. Keep `import 'server-only'` at
the top of each service. Only server repositories may import
`src/lib/database/query.ts`.

Use `src/lib/api-client.ts` for typed browser requests and `src/lib/api-route.ts` for Route Handler parsing. Real projects must enforce authentication and authorization at the server boundary; navigation access metadata is not a security mechanism.

## Query pattern

Use a shared key factory in `queries.ts`. Browser query functions call `client.ts`; server query functions call `service.ts`. Server Components start `prefetchQuery` without awaiting it, dehydrate the cache, and render the client consumer inside a local Suspense boundary.

```tsx
const queryClient = getQueryClient();
void queryClient.prefetchQuery(entitiesServerQueryOptions(filters));

return (
  <HydrationBoundary state={dehydrate(queryClient)}>
    <Suspense fallback={<DataTableSkeleton />}>
      <EntityTable />
    </Suspense>
  </HydrationBoundary>
);
```

Client consumers use `useSuspenseQuery(entitiesQueryOptions(filters))`.

## Mutation pattern

Required shared effects belong in mutation options and return their Promise:

```tsx
export function createEntityMutationOptions() {
  const queryClient = getQueryClient();

  return mutationOptions({
    mutationFn: createEntity,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: entityKeys.all })
  });
}
```

Do not spread the base options and override `onSuccess`. Call-level callbacks are additive:

```tsx
const mutation = useMutation(createEntityMutationOptions());

mutation.mutate(values, {
  onSuccess: () => {
    toast.success('Created');
    router.push('/dashboard/entities');
  }
});
```

See [references/query-abstractions.md](references/query-abstractions.md).

## Forms and tables

- Use `useAppForm` and Zod-derived types.
- Use fields from `useFormFields<T>()`.
- Keep form, shared payload, Route Handler schema, and service fields aligned.
- Drive select/filter options from one shared domain constant.
- Use `Button isLoading` or the form `SubmitButton`.
- Keep table state in nuqs with `shallow: true`.
- Use the same sorting parser as `useDataTable`.

See [references/forms-guide.md](references/forms-guide.md), [references/data-table-guide.md](references/data-table-guide.md), and [references/mock-api-guide.md](references/mock-api-guide.md).

## UI conventions

- Server Components by default.
- Use `PageContainer` header props instead of importing `Heading`.
- Use `cn()` for class merging.
- Extend shadcn UI primitives rather than editing `src/components/ui/` directly.
- Register Tabler icons in `src/components/icons.tsx`; feature code uses `Icons.*`.
- User-facing navigation uses `@/i18n/navigation`.
- Update both message catalogs for visible copy.

For themes and analytics, see [references/theming-guide.md](references/theming-guide.md) and [references/charts-guide.md](references/charts-guide.md).

## Cleanup

Cleanup targets localized routes. When adding/removing an optional feature, update:

- feature folders and localized pages
- navigation and messages
- dependencies
- replacement templates
- `scripts/cleanup.test.js`

Verify with a dry run and the cleanup test suite.
