# Contributing

Thank you for improving Neodmin.

## Development setup

Use the pinned Bun release and a supported Node.js runtime:

```bash
bun install --frozen-lockfile
bun run init
bun run dev
```

Development defaults to the ignored SQLite database at
`data/neodmin.db`. Do not commit `.env.local`, database files, Playwright
state, or generated test artifacts.

## Before opening a pull request

Run the same checks used by CI:

```bash
bun audit
bun run check
bun run build
bun run test:e2e
```

Changes to cleanup behavior must include `scripts/cleanup.test.js` coverage and
a successful dry run. Changes to application identity or defaults belong in
`neodmin.config.json` and its typed consumers. Update both English and Chinese
message catalogs for visible copy.

## Architecture expectations

Keep browser code behind the HTTP client boundary:

```text
Client component -> client.ts -> Route Handler -> service.ts -> repository/backend
Server component -> server-queries.ts -> service.ts -> repository/backend
```

Authentication and authorization must be enforced at server boundaries.
Navigation visibility is not a security control.

Keep pull requests focused, describe user-visible behavior, include validation
evidence, and update `CHANGELOG.md` under `Unreleased` when appropriate.

For vulnerabilities, follow `SECURITY.md` instead of opening a public issue.
