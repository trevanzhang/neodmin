# CLAUDE.md

This is a full-stack Next.js 16 + shadcn/ui admin starter. It is a modular
monolith, not a frontend-only or static-export project: UI, Route Handlers,
authentication, business services, repositories, and migrations deploy
together.

## Key references

- [AGENTS.md](./AGENTS.md) is the canonical project guide.
- [docs/forms.md](./docs/forms.md) documents TanStack Form patterns.
- [docs/themes.md](./docs/themes.md) documents themes and fonts.
- [docs/database.md](./docs/database.md) documents providers, migrations, seeds, and resets.

## Critical conventions

- Localized dashboard pages live under `src/app/[locale]/dashboard`.
- Server prefetch uses `server-queries.ts`; browser queries use `queries.ts`.
- Client code calls `client.ts`; only Route Handlers and Server Components reach server-only `service.ts`.
- Database-backed features keep SQL in `repository.ts`; Auth and application migrations remain separate.
- Application branding comes from `src/config/app-config.ts`; do not hardcode it in UI modules.
- Use `bun run init` for safe first-run setup and `bun run doctor` for read-only environment/database diagnosis.
- Run browser journeys through `bun run test:e2e`; they use an isolated SQLite database and persisted administrator auth state.
- Shared mutation options own and await cache invalidation. UI-only success effects belong on the individual `mutate` call.
- nuqs owns URL state; use the shared sorting parser and `shallow: true`.
- Import icons only from `@/components/icons`.
- Use `useAppForm` and `useFormFields<T>()`.
- Use `PageContainer` header props instead of importing `Heading`.
- Use Bun 1.3.14 and run `bun run check` plus `bun run build` before delivery.
