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
- A server-only data-access layer separated from the browser HTTP client
- Validated Route Handlers for the bundled Product and User demo APIs
- A feature cleanup script with regression tests
- Node.js and Bun production containers

The bundled Product and User data stores are in-memory demos. The structure is suitable as an application foundation, but production projects must replace the mock data layer, add their own authentication/authorization, and configure durable storage.

## Stack

- Next.js 16.2.6 and React 19.2.4
- TypeScript 5.7 in strict mode
- Tailwind CSS v4 and shadcn/ui
- TanStack Query, Table, and Form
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
│   └── users/                    # Uses the same boundary
├── constants/                    # Server-side demo stores
└── lib/                          # API, query, URL-state, and general utilities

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

The application is available at `http://localhost:3000`.

## Data-access boundary

Browser components never import the mock store or server service:

```text
Client component -> client.ts -> /api route -> service.ts -> data store
Server component -> server-queries.ts -> service.ts -> data store
```

Route Handlers validate IDs, query parameters, content type, and JSON payloads before calling the service. Demo mutations are allowed in development. Production rejects demo `POST`, `PUT`, and `DELETE` requests unless `ALLOW_DEMO_MUTATIONS=true` is explicitly set.

When replacing the demo backend:

1. Keep contracts in `types.ts` and validation in `schemas.ts`.
2. Replace the implementation behind `service.ts`.
3. Keep browser code behind `client.ts` and Route Handlers.
4. Add real authentication and authorization checks at the server boundary.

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

GitHub Actions runs `bun run check` and `bun run build` for pushes and pull requests. The pre-push hook runs the same gate locally.

## Environment variables

Copy `env.example.txt` to `.env.local`.

| Variable               | Purpose                                                                    |
| ---------------------- | -------------------------------------------------------------------------- |
| `BUILD_STANDALONE`     | Enables Next.js standalone output for Docker or self-hosting               |
| `ALLOW_DEMO_MUTATIONS` | Opts a production demo into in-memory Product/User mutation endpoints      |

Do not enable demo mutations for a real application.

## Docker

Both images resolve dependencies with the pinned Bun release. `Dockerfile` uses Node.js for the production runtime; `Dockerfile.bun` uses Bun throughout.

```bash
docker build -t neodmin .
docker build -f Dockerfile.bun -t neodmin-bun .

docker run --rm -p 3000:3000 neodmin
```

## License

See [LICENSE](./LICENSE).
