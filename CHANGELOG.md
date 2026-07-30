# Changelog

Notable changes to Neodmin are recorded here.

The format follows Keep a Changelog, and the project uses semantic versioning
for published template releases.

## Unreleased

The first tagged template release is planned as `v0.1.0`; no stable `v1`
compatibility promise is made yet.

### Added

- Persistent Product reference implementation for SQLite and PostgreSQL.
- Idempotent initializer and environment doctor.
- Interactive template customization with validated branding and defaults.
- Playwright coverage for Product CRUD and authentication/authorization boundaries.
- Database readiness endpoint, structured server-error logs, and container health checks.
- Product and Users loading/error boundaries.
- Security, contribution, deployment, and repository-maintenance documentation.

### Changed

- Upgraded Next.js, PostCSS, and Sharp to patched releases.
- Centralized application identity, locale, and theme defaults in `neodmin.config.json`.

### Security

- Added baseline response headers and dependency-audit guidance.
