# Database lifecycle

Neodmin is a full-stack modular monolith. Its backend Route Handlers, business
services, repositories, authentication, and migrations ship with the React
frontend as one Next.js application; this is not a frontend-only deployment.

Neodmin uses one `DATABASE_URL` for authentication and application data:

| Environment | Configuration | Provider |
| --- | --- | --- |
| Local development | Empty or `file:./data/neodmin.db` | SQLite |
| Production | `postgres://...` or `postgresql://...` | PostgreSQL |

SQLite keeps local setup dependency-free. Production runtime rejects SQLite.
Both providers expose the same Product API and repository contract.

## Schema ownership

The physical database is shared, but schema ownership is explicit:

- Better Auth owns its users, sessions, accounts, and rate-limit tables.
- `scripts/db-migrate.ts` owns application tables such as `products`.

Never add application tables to Better Auth migrations or edit an already
applied application migration. Add a new immutable migration instead.

## Commands

```bash
# Safe first-run workflow: env file, both schemas, seeds, and doctor
bun run init

# Initialize Auth and application schemas plus development seeds
bun run setup

# Manage the application schema and Product seed independently
bun run db:migrate
bun run db:seed
bun run db:check
bun run doctor

# Delete and reseed Product rows; disabled in production
bun run db:reset
```

`db:migrate` and `db:seed` are idempotent. The Product seed only inserts its 20
deterministic records when the table is empty.

For a non-production PostgreSQL database, reset requires an additional safety
flag:

```powershell
$env:DB_ALLOW_RESET = 'true'
bun run db:reset
```

Do not put `DB_ALLOW_RESET` in a deployed environment.

## Product persistence reference

The Product feature demonstrates the full dependency path:

```text
Client component
  -> client.ts
  -> /api/products Route Handler
  -> service.ts
  -> repository.ts
  -> shared database connection
```

The service enforces an authenticated session. The repository owns SQL,
pagination, filtering, sorting, and provider normalization. Product prices are
stored as integer minor units in `price_cents` and exposed as decimal numbers
through the API.

## Production deployment

Set a PostgreSQL URL and a strong Auth secret, then run both migration systems
as a release step before starting new application instances:

```bash
bun run auth:migrate
bun run db:migrate
```

Creating the first administrator and inserting Product examples are deliberate,
separate operations:

```bash
bun run auth:seed
bun run db:seed
```

Production deployments normally run migrations once from CI/CD or a release
job, not concurrently from every application replica.

## Verification

`bun run db:check` creates, searches, updates, reloads, and removes a temporary
Product through the repository. CI runs it against both SQLite and PostgreSQL.
`scripts/database.test.js` additionally verifies SQLite migration and seed
idempotency in an isolated temporary database.

`bun run doctor` is the complementary read-only check: it validates runtimes,
environment configuration, connectivity, and required tables without writing
records. Use `bun run doctor --production` to enforce the PostgreSQL, URL, and
secret requirements used by deployed instances.
