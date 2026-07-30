import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { Pool } from 'pg';
import { getDatabaseConfig, getSqlitePath } from './config';

export type SqliteDatabase = import('better-sqlite3').Database;
export type DatabaseConnection = SqliteDatabase | Pool;

declare global {
  var neodminDatabaseConnection: DatabaseConnection | undefined;
}

function createSqliteDatabase(url: string): SqliteDatabase {
  const databasePath = resolve(/* turbopackIgnore: true */ process.cwd(), getSqlitePath(url));
  mkdirSync(dirname(databasePath), { recursive: true });

  const Database = require('better-sqlite3') as typeof import('better-sqlite3');
  const database = new Database(databasePath);
  database.pragma('journal_mode = WAL');
  database.pragma('foreign_keys = ON');
  return database;
}

function createDatabaseConnection(): DatabaseConnection {
  const config = getDatabaseConfig();
  return config.provider === 'postgres'
    ? new Pool({ connectionString: config.url })
    : createSqliteDatabase(config.url);
}

export const databaseConnection =
  globalThis.neodminDatabaseConnection ??
  (globalThis.neodminDatabaseConnection = createDatabaseConnection());

export async function closeDatabaseConnection(): Promise<void> {
  const connection = globalThis.neodminDatabaseConnection;
  globalThis.neodminDatabaseConnection = undefined;

  if (!connection) return;
  if (connection instanceof Pool) {
    await connection.end();
  } else {
    connection.close();
  }
}
