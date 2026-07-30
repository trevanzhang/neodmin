# Neodmin Full-stack Admin Dashboard

A reusable full-stack admin foundation built with Next.js 16, React 19,
TypeScript, Tailwind CSS v4, and shadcn/ui on Base UI primitives.

The current `v0.1.x` line is pre-stable: it is suitable for new projects, but
template conventions may still evolve before the first stable release.

Neodmin is not a frontend-only or statically hosted dashboard. It is a modular
monolith: the React UI, Next.js Route Handlers, authentication, server-side
business services, database repositories, and migrations live in one
repository and deploy as one application. Production requires a Node.js or Bun
server runtime and PostgreSQL.

![Neodmin dashboard preview](./public/neodmin-dashboard.png)

## What is included

- Localized App Router pages under `src/app/[locale]`
- Dashboard layout, analytics charts, data tables, and a command palette
- Centralized application branding with a responsive sidebar identity
- Interactive template customization for branding, locale, theme, and cleanup preset
- Kanban board with drag-and-drop interactions
- Chat interface with responsive conversation and message views
- Notification center with local state
- Form, icon, and React Query example pages
- Ten built-in themes with a theme switcher
- TanStack Query streaming SSR with `HydrationBoundary`, `useSuspenseQuery`, and local Suspense fallbacks
- URL-synchronized table state with nuqs
- TanStack Form and Zod validation
- Better Auth email/password sessions and administrator user management
- Zero-config SQLite persistence for local development
- PostgreSQL persistence baseline for production
- A server-only data-access layer separated from the browser HTTP client
- A persistent Product CRUD reference with migrations, seed data, filtering, and sorting
- Validated and authenticated Route Handlers for Products and users
- A feature cleanup script with regression tests
- Playwright coverage for authentication, authorization, self-lockout protection, and persistent Product CRUD
- Database-backed readiness checks, structured server errors, and baseline security headers
- Health-checked Node.js and Bun production containers

Products and Better Auth accounts share the configured database while keeping
their schemas and migration commands independent.

## Stack

- Next.js 16.2.12 and React 19.2.4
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
├── config/
│   ├── app-config.ts             # Runtime application identity
│   └── template-config.ts        # Typed template defaults
├── features/
│   ├── products/
│   │   ├── api/
│   │   │   ├── types.ts          # Shared contracts
│   │   │   ├── schemas.ts        # Request/filter validation
│   │   │   ├── repository.ts     # SQLite/PostgreSQL queries
│   │   │   ├── service.ts        # Server-only authorization and domain layer
│   │   │   ├── client.ts         # Browser HTTP client
│   │   │   ├── server-queries.ts # RSC prefetch options
│   │   │   ├── queries.ts        # Browser query options and keys
│   │   │   └── mutations.ts      # Browser mutation options
│   │   └── components/
│   ├── auth/                     # Sign-in UI and validation
│   └── users/                    # Better Auth Admin API through the same boundary
└── lib/
    ├── database/                 # Shared provider, connection, and query helpers
    └── ...                       # Auth, API, query, URL-state, and general utilities

scripts/
├── init.mjs
├── customize.mjs
├── capture-preview.mjs
├── doctor.mjs
├── cleanup.js
├── cleanup.test.js
├── db-migrate.ts
├── db-seed.ts
├── db-reset.ts
├── db-check.ts
└── cleanup-templates/

neodmin.config.json               # Branding, locale, and theme source of truth
```

## Getting started

Requirements:

- Bun 1.3.14 (pinned in `.bun-version` and `package.json`)
- Node.js 22.20 or newer

```bash
git clone <your-repository-url> neodmin
cd neodmin
bun install --frozen-lockfile
bun run customize
bun run init
bun run dev
```

`bun run customize` configures the application name, description, repository
URL, default language, default theme, and an optional cleanup preset. The
interactive command shows the complete result before writing it.

`bun run init` creates `.env.local` when needed, applies both migration
systems, seeds the development administrator and Products, and finishes with
an environment/database health check. It is safe to rerun and never overwrites
an existing `.env.local`.

`bun run dev` also runs the idempotent schema and seed setup before starting.
Local development creates `data/neodmin.db` and provides:

```text
admin@example.com
ChangeMe123!
```

The application is available at `http://localhost:3000`. Change the seeded
credentials when using the template beyond local evaluation.

See [Database lifecycle](./docs/database.md) and
[Authentication and databases](./docs/authentication.md) before deploying.

## Customize the template

Run the interactive workflow or provide flags for repeatable scaffolding:

```bash
bun run customize

bun run customize -- \
  --app-name "Acme Admin" \
  --description "Operations console for Acme" \
  --repository-url https://github.com/acme/admin \
  --default-locale en \
  --default-theme supabase \
  --preset standard

# Preview configuration and cleanup without writing
bun run customize -- --app-name "Acme Admin" --preset minimal --dry-run
```

Supported cleanup presets are `showcase`, `standard`, and `minimal`. When the
minimal preset removes extra themes, it preserves the selected default theme.
Customization writes only `neodmin.config.json`; runtime branding, metadata,
localization, and theme defaults derive from that file.

## Environment doctor

Use the doctor when onboarding a machine or diagnosing startup problems:

```bash
bun run doctor
bun run doctor --production
```

The development check verifies the pinned Bun and Node.js versions,
dependencies, environment file, database provider, connectivity, and the
minimum Auth/Product schema. The production mode additionally requires
PostgreSQL, public application/Auth URLs, and a Better Auth secret of at least
32 characters. It reports configuration problems without changing data.

## Data-access boundary

Browser components never import the server service, repository, or database:

```text
Client component -> client.ts -> /api route -> service.ts -> repository.ts -> database
Server component -> server-queries.ts -> service.ts -> repository.ts -> database
```

Route Handlers validate IDs, query parameters, content type, and JSON payloads
before calling the service. Every Product operation requires an authenticated
session. User management additionally requires an administrator.

When replacing the Product persistence implementation:

1. Keep contracts in `types.ts` and validation in `schemas.ts`.
2. Replace the implementation behind `repository.ts`.
3. Keep browser code behind `client.ts` and Route Handlers.
4. Add domain-specific permission checks alongside the existing session boundary.

## Database lifecycle

The same `DATABASE_URL` selects the provider for Auth and application data.
Better Auth and application tables intentionally use separate migration
commands:

```bash
bun run auth:migrate
bun run db:migrate
bun run db:seed
bun run db:check

# Local SQLite only by default; PostgreSQL requires DB_ALLOW_RESET=true
bun run db:reset
```

`bun run setup` initializes both schemas and both development seeds. Product
prices are persisted as integer minor units (`price_cents`) and converted at
the repository boundary.

## Mutation callbacks

Shared mutation options own cache invalidation. Component-specific UI effects belong to the individual `mutate`/`mutateAsync` call so they do not replace the shared `onSuccess` callback.

## Cleanup

The cleanup script understands localized routes, skips features that are already absent, and supports dry runs.

```bash
bun run cleanup --list
bun run cleanup --list-presets
bun run cleanup --dry-run --preset standard
bun run cleanup --preset minimal
bun run cleanup --interactive
bun run cleanup --dry-run chat
bun run cleanup kanban chat notifications
bun run test
```

Run cleanup from a Git repository with at least one commit. Review a dry run before removing features. The script updates source files, dependencies, navigation, messages, and its localized replacement templates together.

Presets provide supported cleanup baselines:

- `minimal` keeps the authenticated core, Product and Users examples, Profile,
  Overview, and the Vercel theme.
- `standard` additionally keeps Notifications and all themes.
- `showcase` keeps every optional feature and makes no changes.

## Quality checks

```bash
bun run format:check
bun run lint:strict
bun run typecheck
bun run test
bun audit
bun run doctor
bun run build

# The same non-build checks in one command
bun run check
```

Install the Playwright browser once, then run the end-to-end suite:

```bash
bun run test:e2e:install
bun run test:e2e

# Optional interactive runner
bun run test:e2e:ui
```

Playwright starts the application on port `3100` with its own ignored
`data/neodmin-e2e.db`. It verifies anonymous and standard-user boundaries,
administrator self-lockout protection, and Product creation, editing,
persistence, and deletion. It does not reuse the normal development database.

If the bundled Chromium download is unavailable but Google Chrome is already
installed, set `PLAYWRIGHT_USE_SYSTEM_CHROME=true` for a local diagnostic run.
CI and normal runs continue to use Playwright's pinned Chromium build.

To regenerate the branded README screenshot after a visual change:

```bash
bun run preview:capture
```

GitHub Actions initializes and verifies both SQLite and PostgreSQL, runs the
Chromium end-to-end suite, builds the application, then builds and boots both
production container variants against PostgreSQL. The pre-push hook runs the
faster non-browser quality gate.

## Environment variables

Copy `env.example.txt` to `.env.local`.

| Variable              | Purpose                                                             |
| --------------------- | ------------------------------------------------------------------- |
| `DATABASE_URL`        | Empty locally for SQLite; required PostgreSQL URL in production     |
| `BETTER_AUTH_SECRET`  | Session secret; at least 32 characters in production                |
| `BETTER_AUTH_URL`     | Public application origin used by Better Auth                       |
| `AUTH_ALLOW_SIGN_UP`  | Enables public email registration; disabled by default              |
| `AUTH_SEED_*`         | Optional administrator name, email, and password for `auth:seed`    |
| `BUILD_STANDALONE`    | Enables Next.js standalone output for Docker or self-hosting        |
| `NEXT_PUBLIC_APP_URL` | Canonical public origin for metadata and authentication URL fallback |

## Docker

Both images resolve dependencies with the pinned Bun release. `Dockerfile`
uses Node.js for the production runtime; `Dockerfile.bun` uses Bun throughout.
Both refuse to start without PostgreSQL and a strong Better Auth secret, and
both use `/api/health` as their container readiness check.

```bash
docker compose up -d postgres

export DATABASE_URL=postgresql://postgres:postgres@localhost:5432/neodmin
export BETTER_AUTH_SECRET=replace-with-at-least-32-random-characters
export BETTER_AUTH_URL=http://localhost:3000
export NEXT_PUBLIC_APP_URL=http://localhost:3000

bun run auth:migrate
bun run db:migrate
bun run doctor --production

# Then create the first administrator with the AUTH_SEED_* variables documented
# in docs/authentication.md.

docker build -t neodmin .
docker build -f Dockerfile.bun -t neodmin-bun .

docker run --rm -p 3000:3000 \
  -e DATABASE_URL=postgresql://postgres:postgres@host.docker.internal:5432/neodmin \
  -e BETTER_AUTH_SECRET=replace-with-at-least-32-random-characters \
  -e BETTER_AUTH_URL=http://localhost:3000 \
  -e NEXT_PUBLIC_APP_URL=http://localhost:3000 \
  neodmin
```

Run Auth and application migrations as a release step before starting a new
application version. See [Production deployment](./docs/deployment.md) for
the complete sequence, health-check contract, security headers, and logging
behavior.

## Security and contributing

Please report vulnerabilities through the private process in
[SECURITY.md](./SECURITY.md), not through a public issue. Development setup,
quality gates, and pull-request expectations are documented in
[CONTRIBUTING.md](./CONTRIBUTING.md). User-visible changes are tracked in
[CHANGELOG.md](./CHANGELOG.md).

## Acknowledgements

Neodmin builds on the open-source work of
[Kiranism/next-shadcn-dashboard-starter](https://github.com/Kiranism/next-shadcn-dashboard-starter),
originally licensed under the MIT License.

## License

This project is licensed under the [MIT License](./LICENSE).
