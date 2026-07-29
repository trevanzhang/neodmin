# Neodmin Dashboard Template

A reusable admin dashboard foundation built with Next.js 16, React 19, TypeScript, Tailwind CSS v4, and shadcn/ui on Base UI primitives.

![Dashboard preview](/public/shadcn-dashboard.png)

## What is included

- Localized App Router pages under `src/app/[locale]`
- Dashboard layout, analytics charts, data tables, and a command palette
- Kanban board with drag-and-drop interactions
- Chat interface with responsive conversation and message views
- Notification center with local state
- Form, icon, and React Query example pages
- Ten built-in themes with a theme switcher
- TanStack Query streaming SSR with `HydrationBoundary`, `useSuspenseQuery`, and local Suspense fallbacks
- URL-synchronized table state with nuqs
- TanStack Form and Zod validation
- Better Auth email/password sessions and administrator user management
- Zero-config SQLite authentication for local development
- PostgreSQL authentication baseline for production
- A server-only data-access layer separated from the browser HTTP client
- Validated Route Handlers for Product demos and real authentication users
- A feature cleanup script with regression tests
- Node.js and Bun production containers

The Product store remains an in-memory demo. Users are real Better Auth accounts backed by SQLite locally or PostgreSQL in production.

## Stack

- Next.js 16.2.6 and React 19.2.4
- TypeScript 5.7 in strict mode
- Tailwind CSS v4 and shadcn/ui
- TanStack Query, Table, and Form
- Better Auth with SQLite and PostgreSQL adapters
- Zod, nuqs, Zustand, Recharts
- OxLint and Oxfmt
- Bun 1.3.14

## Project structure

```text
src/
├── app/
│   ├── [locale]/dashboard/       # Localized dashboard pages
│   └── api/                      # Validated Route Handlers
├── components/                   # Shared UI, layout, form, and theme components
├── features/
│   ├── products/
│   │   ├── api/
│   │   │   ├── types.ts          # Shared contracts
│   │   │   ├── schemas.ts        # Request/filter validation
│   │   │   ├── service.ts        # Server-only data access
│   │   │   ├── client.ts         # Browser HTTP client
│   │   │   ├── server-queries.ts # RSC prefetch options
│   │   │   ├── queries.ts        # Browser query options and keys
│   │   │   └── mutations.ts      # Browser mutation options
│   │   └── components/
│   ├── auth/                     # Sign-in UI and validation
│   └── users/                    # Better Auth Admin API through the same boundary
├── constants/                    # Product demo store
└── lib/                          # Auth, API, query, URL-state, and general utilities

scripts/
├── cleanup.js
├── cleanup.test.js
└── cleanup-templates/
```

## Getting started

Requirements:

- Bun 1.3.14 (pinned in `.bun-version` and `package.json`)
- Node.js 22.20 or newer

```bash
git clone <your-repository-url> neodmin
cd neodmin
bun install --frozen-lockfile
Copy-Item env.example.txt .env.local
bun run dev
```

On macOS or Linux, replace the copy command with:

```bash
cp env.example.txt .env.local
```

`bun run dev` creates `data/neodmin.db`, applies the authentication schema, and
seeds the development administrator automatically:

```text
admin@example.com
ChangeMe123!
```

The application is available at `http://localhost:3000`. Change the seeded
credentials when using the template beyond local evaluation.

See [Authentication and databases](./docs/authentication.md) before deploying.

## Data-access boundary

Browser components never import the mock store or server service:

```text
Client component -> client.ts -> /api route -> service.ts -> data store
Server component -> server-queries.ts -> service.ts -> data store
```

Route Handlers validate IDs, query parameters, content type, and JSON payloads before calling the service. User services additionally require a Better Auth administrator session. Product demo mutations are allowed in development and rejected in production unless `ALLOW_DEMO_MUTATIONS=true` is explicitly set.

When replacing the demo backend:

1. Keep contracts in `types.ts` and validation in `schemas.ts`.
2. Replace the implementation behind `service.ts`.
3. Keep browser code behind `client.ts` and Route Handlers.
4. Add domain-specific permission checks alongside the existing session boundary.

## Mutation callbacks

Shared mutation options own cache invalidation. Component-specific UI effects belong to the individual `mutate`/`mutateAsync` call so they do not replace the shared `onSuccess` callback.

## Cleanup

The cleanup script understands localized routes, skips features that are already absent, and supports dry runs.

```bash
bun run cleanup --list
bun run cleanup --interactive
bun run cleanup --dry-run chat
bun run cleanup kanban chat notifications
bun run test
```

Run cleanup from a Git repository with at least one commit. Review a dry run before removing features. The script updates source files, dependencies, navigation, messages, and its localized replacement templates together.

## Quality checks

```bash
bun run format:check
bun run lint:strict
bun run typecheck
bun run test
bun run build

# The same non-build checks in one command
bun run check
```

GitHub Actions initializes and verifies both SQLite and PostgreSQL before running
`bun run check` and `bun run build`. The pre-push hook runs the local quality gate.

## Environment variables

Copy `env.example.txt` to `.env.local`.

| Variable               | Purpose                                                                  |
| ---------------------- | ------------------------------------------------------------------------ |
| `DATABASE_URL`         | Empty locally for SQLite; required PostgreSQL URL in production          |
| `BETTER_AUTH_SECRET`   | Session secret; at least 32 characters in production                     |
| `BETTER_AUTH_URL`      | Public application origin used by Better Auth                            |
| `AUTH_ALLOW_SIGN_UP`   | Enables public email registration; disabled by default                   |
| `AUTH_SEED_*`          | Optional administrator name, email, and password for `auth:seed`         |
| `BUILD_STANDALONE`     | Enables Next.js standalone output for Docker or self-hosting             |
| `ALLOW_DEMO_MUTATIONS` | Opts a production demo into in-memory Product mutation endpoints         |

Do not enable demo mutations for a real application.

## Docker

Both images resolve dependencies with the pinned Bun release. `Dockerfile` uses Node.js for the production runtime; `Dockerfile.bun` uses Bun throughout. Both refuse to start without PostgreSQL and a strong Better Auth secret.

```bash
docker compose up -d postgres

DATABASE_URL=postgresql://postgres:postgres@localhost:5432/neodmin \
BETTER_AUTH_SECRET=replace-with-at-least-32-random-characters \
BETTER_AUTH_URL=http://localhost:3000 \
bun run auth:migrate

# Then create the first administrator with the AUTH_SEED_* variables documented
# in docs/authentication.md.

docker build -t neodmin .
docker build -f Dockerfile.bun -t neodmin-bun .

docker run --rm -p 3000:3000 \
  -e DATABASE_URL=postgresql://postgres:postgres@host.docker.internal:5432/neodmin \
  -e BETTER_AUTH_SECRET=replace-with-at-least-32-random-characters \
  -e BETTER_AUTH_URL=http://localhost:3000 \
  neodmin
```

## License

See [LICENSE](./LICENSE).
