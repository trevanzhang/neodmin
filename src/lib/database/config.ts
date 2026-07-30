const SQLITE_PREFIX = 'file:';
const DEFAULT_SQLITE_URL = 'file:./data/neodmin.db';
const PRODUCTION_BUILD_PHASE = 'phase-production-build';

export type DatabaseProvider = 'sqlite' | 'postgres';

export interface DatabaseConfig {
  provider: DatabaseProvider;
  url: string;
}

function isPostgresUrl(value: string): boolean {
  return value.startsWith('postgres://') || value.startsWith('postgresql://');
}

function isProductionRuntime(): boolean {
  return process.env.NODE_ENV === 'production' && process.env.NEXT_PHASE !== PRODUCTION_BUILD_PHASE;
}

export function getDatabaseConfig(): DatabaseConfig {
  const url = process.env.DATABASE_URL?.trim() || DEFAULT_SQLITE_URL;

  if (isPostgresUrl(url)) {
    return { provider: 'postgres', url };
  }

  if (url.startsWith(SQLITE_PREFIX)) {
    if (isProductionRuntime()) {
      throw new Error(
        'Production requires PostgreSQL. Set DATABASE_URL to a postgres:// or postgresql:// URL.'
      );
    }
    return { provider: 'sqlite', url };
  }

  throw new Error(
    'Unsupported DATABASE_URL. Use file:./path.db for local SQLite or a postgres:// URL for PostgreSQL.'
  );
}

export function getSqlitePath(url: string): string {
  if (!url.startsWith(SQLITE_PREFIX)) {
    throw new Error('SQLite URLs must start with file:.');
  }
  return url.slice(SQLITE_PREFIX.length);
}
