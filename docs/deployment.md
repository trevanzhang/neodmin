# Production deployment

Neodmin is a full-stack application, not a static export. Production requires
a long-running Node.js or Bun server and PostgreSQL.

The `v0.1.x` release line is intentionally pre-stable. Pin the exact template
revision used by a derived application and review changelog entries before
pulling later template changes.

## Release sequence

Set the production environment variables before running any command:

```bash
export NODE_ENV=production
export DATABASE_URL=postgresql://user:password@database.example.com:5432/neodmin
export BETTER_AUTH_SECRET=replace-with-at-least-32-random-characters
export BETTER_AUTH_URL=https://admin.example.com
export NEXT_PUBLIC_APP_URL=https://admin.example.com
```

Apply both independently managed schemas before starting the new release:

```bash
bun run auth:migrate
bun run db:migrate
bun run doctor --production
bun run auth:check-production
```

Run migrations as a single release job when deploying multiple application
replicas. Do not run destructive reset commands as part of deployment.

## Container images

`Dockerfile` builds with Bun and runs the standalone output on Node.js.
`Dockerfile.bun` uses Bun for both build and runtime. Both run as non-root
users and refuse to start when PostgreSQL or the authentication secret is not
configured safely.

The images expose port `3000` and include a Docker health check against:

```text
GET /api/health
```

A healthy response has HTTP status `200`, `Cache-Control: no-store`, and this
shape:

```json
{
  "status": "ok",
  "checks": {
    "database": "ok"
  },
  "timestamp": "2026-07-30T00:00:00.000Z"
}
```

Database failures return `503` without exposing connection details.

## Container acceptance tests

CI builds both production images, verifies that unsafe runtime configuration
is rejected, starts each image against PostgreSQL, waits for Docker and
application health checks, and runs the same authentication, authorization,
and Product browser journeys used by local development.

Playwright can target an already running production service without starting
its development web server:

```bash
PLAYWRIGHT_BASE_URL=http://127.0.0.1:3200 \
PLAYWRIGHT_SKIP_WEBSERVER=true \
bun run test:e2e
```

The target must already contain the Auth and application schemas plus the demo
administrator expected by the test setup. Use a disposable database because
the suite creates a standard user and temporary Products.

## Security headers

All routes receive baseline headers that prevent MIME sniffing and framing,
limit referrer information and browser permissions, and constrain CSP base,
form, frame, and object sources. Applications that add third-party scripts,
embedded content, OAuth popups, or asset CDNs should extend the policy
deliberately and test those integrations.

TLS termination should add HTTP Strict Transport Security after the deployment
is confirmed to be HTTPS-only.

## Logging

Unexpected Route Handler and health-check failures are written as one-line
structured JSON records with an event name, timestamp, and normalized error.
Known authentication, authorization, and validation failures are returned to
the caller without noisy server-error logs.

Production platforms should collect standard error output and attach their own
request or trace identifiers at the proxy or observability layer. Do not log
credentials, session cookies, database URLs, or direct personal data.
