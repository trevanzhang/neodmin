# AGENTS.md

Project-specific instructions for coding agents working on Neodmin.

## Project

Neodmin is a reusable admin dashboard template:

- Next.js 16.2.6 App Router
- React 19.2.4 and TypeScript 5.7 strict mode
- Tailwind CSS v4
- shadcn/ui on Base UI primitives
- TanStack Query, Table, and Form
- Better Auth with SQLite development and PostgreSQL production storage
- Zod, nuqs, Zustand, and Recharts
- Bun 1.3.14 as the only supported package manager

The Product store is an in-memory demo. Users are canonical Better Auth accounts.
The starter enforces authenticated dashboard access and administrator-only user
management; production consumers add domain-specific permissions as needed.

## Commands

```bash
bun install --frozen-lockfile
bun run auth:setup
bun run dev
bun run format
bun run format:check
bun run lint
bun run lint:strict
bun run typecheck
bun run test
bun run check
bun run build
```

`bun run check` is the non-build quality gate. Pre-push and CI run it before `bun run build`.

Copy `env.example.txt` to `.env.local`. Development defaults to
`file:./data/neodmin.db`; `bun run dev` applies the schema and seeds the demo
administrator. Production requires PostgreSQL plus a strong
`BETTER_AUTH_SECRET`. `BUILD_STANDALONE=true` enables Docker/self-hosted output.
Production Product demo mutations are disabled unless
`ALLOW_DEMO_MUTATIONS=true`.

## Routes and localization

- Localized pages live under `src/app/[locale]/`.
- Dashboard pages live under `src/app/[locale]/dashboard/`.
- API Route Handlers live under `src/app/api/`; they are not locale-prefixed.
- Use `@/i18n/navigation` instead of `next/navigation` for user-facing links, redirects, and routers.
- Use `next-intl` messages for visible copy. Update both `messages/en.json` and `messages/zh.json`.

## Feature structure and API boundary

New server-backed features follow this structure:

```text
src/features/<name>/
├── api/
│   ├── types.ts          # Shared DTOs and domain contracts
│   ├── schemas.ts        # Zod request/filter schemas
│   ├── service.ts        # Server-only data-access layer
│   ├── client.ts         # Browser HTTP client
│   ├── server-queries.ts # Query options used by Server Components
│   ├── queries.ts        # Browser query options and key factory
│   └── mutations.ts      # Browser mutation options
├── components/
└── schemas/              # UI-only schemas when needed
```

The dependency directions are:

```text
Client component -> client.ts -> /api Route Handler -> service.ts -> store/backend
Server component -> server-queries.ts -> service.ts -> store/backend
```

Rules:

1. `service.ts` must import `server-only` and must never enter a client module graph.
2. Only the Product server service may import `src/constants/mock-api*.ts`.
3. Browser queries and mutations call `client.ts`, never `service.ts`.
4. Route Handlers validate search params, IDs, content type, and payloads before calling the service.
5. Reuse schemas and types across routes instead of reconstructing partial contracts.
6. Preserve the existing authentication boundary and add domain authorization in the service.

Use `src/lib/api-client.ts` for browser fetches, `src/lib/api-route.ts` for
Route Handler parsing/error mapping, and `src/lib/auth/session.ts` for server
session and role checks.

## TanStack Query

- Define hierarchical query key factories with `all`, `list`, and `detail` keys.
- Server Components prefetch with options from `server-queries.ts`.
- Client components use `useSuspenseQuery()` with options from `queries.ts`.
- Wrap streamed client content in a local `<Suspense>` boundary with a shape-matched fallback.
- Keep URL table state in nuqs with `shallow: true`.

Shared mutation options own required data effects such as cache invalidation:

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

Do not override that callback by spreading the options into a new object with another `onSuccess`. Put component-specific effects on the individual call:

```tsx
const mutation = useMutation(createEntityMutationOptions());

mutation.mutate(payload, {
  onSuccess: () => {
    toast.success('Created');
    router.push('/dashboard/entities');
  }
});
```

Return or await cache invalidation so mutation pending state covers the refresh.

## Forms

- Use TanStack Form through `useAppForm` from `@/components/ui/tanstack-form`.
- Use Zod for payload validation and derive form types from the schema.
- Do not keep required form fields that the API discards.
- Do not call `useState` inside an `AppField` render prop; extract stateful fields into components.
- Use `<Button isLoading={isPending}>`; `SubmitButton` already tracks form submission.
- Reset external form state in an effect when a sheet/dialog closes or changes entity.

## Components and styling

- Server Components are the default. Add `'use client'` only for hooks, browser APIs, or event handlers.
- Use function declarations for components and `{ComponentName}Props` interfaces.
- Use `cn()` for class merging.
- Do not directly customize generated files in `src/components/ui/`; compose or extend them.
- Page headings belong in `PageContainer` props: `pageTitle`, `pageDescription`, and `pageHeaderAction`.
- Use logical CSS properties where direction matters because the app supports English and Chinese.

## Icons

All icons are registered in `src/components/icons.tsx`.

- Never import `@tabler/icons-react` from feature or page code.
- Add the raw Tabler icon to the registry, expose a semantic key, and use `Icons.key`.

## Navigation and access control

Navigation is configured in `src/config/nav-config.ts`. `access.roles` controls
client-side visibility and currently supports `admin` and `user`.

Do not present client-side navigation filtering as security. Dashboard layouts,
pages, Route Handlers, and services must independently enforce authorization.

## Authentication and users

- `src/lib/auth/config.ts` is the canonical Better Auth configuration.
- `src/lib/auth/database.ts` is the only SQLite/PostgreSQL provider branch.
- Leave `DATABASE_URL` empty in development to use SQLite.
- Production runtime must use PostgreSQL; do not weaken the startup guard.
- Public sign-up is disabled unless `AUTH_ALLOW_SIGN_UP=true`.
- Users are Better Auth accounts. Never reintroduce a parallel mock user store.
- User IDs are strings; roles are `admin` or `user`; statuses are `active` or `banned`.
- The Users service calls the Better Auth Admin API and requires an administrator.
- Proxy cookie checks are optimistic only. Secure checks remain at server boundaries.

## Product contract

- Product categories come from `PRODUCT_CATEGORIES` in `src/features/products/api/types.ts`.
- API validation, mock generation, form options, and table filters must derive from that same list.
- Do not duplicate category constants.
- Keep payload fields aligned across the shared type, Zod schema, form, service, and Route Handler.

## Cleanup system

`scripts/cleanup.js` removes optional features. Replacement files live in `scripts/cleanup-templates/`.

```bash
bun run cleanup --list
bun run cleanup --interactive
bun run cleanup --dry-run kanban
bun run cleanup kanban chat notifications
```

Cleanup rules:

- Target localized pages under `src/app/[locale]`.
- Skip features that are already absent.
- Keep replacement templates typechecked and synchronized with current routing/i18n conventions.
- Update `scripts/cleanup.test.js` when changing cleanup behavior.
- Run a dry run and the cleanup tests before shipping changes.

After permanently using cleanup in a derived project, the cleanup script and templates may be deleted.

## Tooling and deployment

- OxLint is the linter; Oxfmt is the formatter.
- Bun version is pinned in `.bun-version`, `package.json`, CI, and Dockerfiles.
- `.nvmrc` pins the supported Node.js development/runtime line.
- `Dockerfile` builds with Bun and runs the standalone app on Node.js.
- `Dockerfile.bun` uses Bun for build and runtime.

## Adding a feature

1. Define contracts in `api/types.ts`.
2. Define request/filter schemas in `api/schemas.ts`.
3. Implement server-only access in `api/service.ts`.
4. Add validated Route Handlers under `src/app/api/<name>/`.
5. Add the browser boundary in `api/client.ts`.
6. Add server and browser query options plus mutations.
7. Build components under `src/features/<name>/components/`.
8. Add the localized page under `src/app/[locale]/dashboard/<name>/`.
9. Add navigation and translated messages.
10. Register any new icon centrally.
11. Run `bun run check` and `bun run build`.
