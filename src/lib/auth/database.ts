import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { Pool } from 'pg';

type SqliteDatabase = import('better-sqlite3').Database;
type AuthDatabase = SqliteDatabase | Pool;

const SQLITE_PREFIX = 'file:';
const DEFAULT_SQLITE_URL = 'file:./data/neodmin.db';
const PRODUCTION_BUILD_PHASE = 'phase-production-build';

declare global {
  var neodminAuthDatabase: AuthDatabase | undefined;
}

function isPostgresUrl(value: string): boolean {
  return value.startsWith('postgres://') || value.startsWith('postgresql://');
}

function isProductionRuntime(): boolean {
  return process.env.NODE_ENV === 'production' && process.env.NEXT_PHASE !== PRODUCTION_BUILD_PHASE;
}

export type AuthDatabaseProvider = 'sqlite' | 'postgres';

export interface AuthDatabaseConfig {
  provider: AuthDatabaseProvider;
  url: string;
}

export function getAuthDatabaseConfig(): AuthDatabaseConfig {
  const url = process.env.DATABASE_URL?.trim() || DEFAULT_SQLITE_URL;

  if (isPostgresUrl(url)) {
    return { provider: 'postgres', url };
  }

  if (url.startsWith(SQLITE_PREFIX)) {
    if (isProductionRuntime()) {
      throw new Error(
        'Production authentication requires PostgreSQL. Set DATABASE_URL to a postgres:// or postgresql:// URL.'
      );
    }
    return { provider: 'sqlite', url };
  }

  throw new Error(
    'Unsupported DATABASE_URL. Use file:./path.db for local SQLite or a postgres:// URL for PostgreSQL.'
  );
}

function createSqliteDatabase(url: string): SqliteDatabase {
  const configuredPath = url.slice(SQLITE_PREFIX.length);
  const databasePath = resolve(/* turbopackIgnore: true */ process.cwd(), configuredPath);
  mkdirSync(dirname(databasePath), { recursive: true });

  const Database = require('better-sqlite3') as typeof import('better-sqlite3');
  const database = new Database(databasePath);
  database.pragma('journal_mode = WAL');
  database.pragma('foreign_keys = ON');
  return database;
}

function createAuthDatabase(): AuthDatabase {
  const config = getAuthDatabaseConfig();
  return config.provider === 'postgres'
    ? new Pool({ connectionString: config.url })
    : createSqliteDatabase(config.url);
}

export const authDatabase =
  globalThis.neodminAuthDatabase ?? (globalThis.neodminAuthDatabase = createAuthDatabase());

export async function closeAuthDatabase(): Promise<void> {
  const database = globalThis.neodminAuthDatabase;
  globalThis.neodminAuthDatabase = undefined;

  if (!database) return;
  if (database instanceof Pool) {
    await database.end();
  } else {
    database.close();
  }
}
