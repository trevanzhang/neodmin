# Security policy

## Supported versions

Neodmin is a starter template rather than a hosted service. Security fixes are
applied to the latest revision of the default branch. Derived applications are
responsible for tracking upstream changes and maintaining their own
dependencies and deployment configuration.

## Reporting a vulnerability

Do not open a public issue for a suspected vulnerability. Use GitHub's private
security advisory feature for this repository and include:

- the affected revision or version;
- reproduction steps or a minimal proof of concept;
- the expected impact;
- any known mitigations.

Avoid including real credentials, session tokens, personal data, or production
database contents. A maintainer should acknowledge the report within seven
days and coordinate disclosure after a fix is available.

## Operator responsibilities

Production users must use PostgreSQL, a unique authentication secret of at
least 32 characters, HTTPS, restricted database credentials, and a private
migration workflow. Run `bun audit`, `bun run doctor --production`, the full
quality gate, and the build before each release.
