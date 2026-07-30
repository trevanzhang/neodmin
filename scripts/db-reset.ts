import { loadEnvConfig } from '@next/env';
import { Pool } from 'pg';
import type { SqliteDatabase } from '../src/lib/database/connection';

async function main(): Promise<void> {
  loadEnvConfig(process.cwd());
  const { getDatabaseConfig } = await import('../src/lib/database/config');
  const config = getDatabaseConfig();
  if (process.env.NODE_ENV === 'production') {
    throw new Error('db:reset is disabled in production.');
  }
  if (config.provider === 'postgres' && process.env.DB_ALLOW_RESET !== 'true') {
    throw new Error('Set DB_ALLOW_RESET=true to reset a non-production PostgreSQL database.');
  }

  const { closeDatabaseConnection, databaseConnection } =
    await import('../src/lib/database/connection');
  try {
    if (config.provider === 'postgres') {
      await (databaseConnection as Pool).query('TRUNCATE TABLE products RESTART IDENTITY');
    } else {
      const database = databaseConnection as SqliteDatabase;
      database.transaction(() => {
        database.prepare('DELETE FROM products').run();
        database.prepare("DELETE FROM sqlite_sequence WHERE name = 'products'").run();
      })();
    }
    console.log(`Product data reset (${config.provider}).`);
  } finally {
    await closeDatabaseConnection();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
