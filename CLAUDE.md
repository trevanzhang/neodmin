# CLAUDE.md

This is a Next.js 16 + shadcn/ui admin dashboard template.

## Key references

- [AGENTS.md](./AGENTS.md) is the canonical project guide.
- [docs/forms.md](./docs/forms.md) documents TanStack Form patterns.
- [docs/themes.md](./docs/themes.md) documents themes and fonts.

## Critical conventions

- Localized dashboard pages live under `src/app/[locale]/dashboard`.
- Server prefetch uses `server-queries.ts`; browser queries use `queries.ts`.
- Client code calls `client.ts`; only Route Handlers and Server Components reach server-only `service.ts`.
- Shared mutation options own and await cache invalidation. UI-only success effects belong on the individual `mutate` call.
- nuqs owns URL state; use the shared sorting parser and `shallow: true`.
- Import icons only from `@/components/icons`.
- Use `useAppForm` and `useFormFields<T>()`.
- Use `PageContainer` header props instead of importing `Heading`.
- Use Bun 1.3.14 and run `bun run check` plus `bun run build` before delivery.
