# Authentication and databases

Neodmin uses Better Auth for email/password authentication, database-backed
sessions, roles, account status, and administrator user management.

## Local development: SQLite

No database configuration is required. When `DATABASE_URL` is absent, the
application uses:

```text
file:./data/neodmin.db
```

For a fresh checkout, run `bun run init`. It creates `.env.local` only when
the file is absent, applies both schemas, creates development seed data, and
runs the environment doctor.

`bun run dev` runs the combined `setup` command first. It applies the Better
Auth and application schemas, creates the development administrator when it
does not already exist, and seeds Products when their table is empty:

```text
Email: admin@example.com
Password: ChangeMe123!
```

The database directory is ignored by Git and Docker. SQLite is for local
development only; it is not a supported production deployment.

Useful commands:

```bash
bun run auth:migrate
bun run auth:seed
bun run auth:setup
bun run setup
bun run doctor
```

Override the seeded account with `AUTH_SEED_EMAIL`, `AUTH_SEED_NAME`, and
`AUTH_SEED_PASSWORD`. PostgreSQL never uses the demo defaults; all three values
must be supplied when seeding it.

## Production: PostgreSQL

Start the optional local PostgreSQL service:

```bash
docker compose up -d postgres
```

If port 5432 is already in use, override only the host port:

```bash
POSTGRES_PORT=55432 docker compose up -d postgres
```

On PowerShell, set `$env:POSTGRES_PORT='55432'` before the command.

Configure the application:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/neodmin
BETTER_AUTH_SECRET=replace-with-at-least-32-random-characters
BETTER_AUTH_URL=https://admin.example.com
NEXT_PUBLIC_APP_URL=https://admin.example.com
```

Apply the schema and create the first administrator:

```bash
bun run auth:migrate
bun run db:migrate

AUTH_SEED_EMAIL=admin@example.com
AUTH_SEED_NAME=Administrator
AUTH_SEED_PASSWORD=replace-with-a-strong-password
bun run auth:seed
```

The production start command and both Docker images reject SQLite, a missing
database URL, or a Better Auth secret shorter than 32 characters.

Run `bun run doctor --production` with the deployment environment loaded to
check those requirements, public URLs, database connectivity, and the minimum
Auth/Product schema before starting the application. The doctor is read-only.

SQLite data is not automatically promoted to PostgreSQL. Initialize a fresh
production database and create the intended administrator instead of copying
development accounts.

Application migrations are independent from Better Auth migrations. See
[Database lifecycle](./database.md) for Product migration, seed, reset, and
verification commands.

## Authorization boundaries

The Next.js proxy only checks whether a session cookie appears to exist, so it
can redirect unauthenticated navigation quickly. It is not a security
boundary.

Security is enforced again in:

- the localized dashboard layout for authenticated access;
- the Users page for the administrator role;
- the `/api/users` Route Handlers;
- the server-only Users service and Better Auth Admin API.

Navigation filtering is user experience only. New protected features must call
the session/role helpers or define their own domain permission check in the
server service.

## Account contract

The Users page manages the same accounts that sign in:

- IDs are opaque strings.
- Roles are `admin` and `user`.
- Status is `active` or `banned`.
- Banning revokes active sessions.
- Deleting an account is permanent.
- The current administrator cannot delete, ban, or demote their own account.

Do not create a second application-user table unless it represents a separate
domain entity with an explicit relation to the Better Auth user ID.

## External services

The default configuration does not require Clerk, OAuth providers, hosted
Better Auth infrastructure, or an email provider. Public sign-up is disabled.

If email verification or password reset is added later, make the transport
configurable and use a local SMTP catcher such as Mailpit in development.
