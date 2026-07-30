import type { QueryResultRow } from 'pg';
import { Pool } from 'pg';
import { databaseConnection, type SqliteDatabase } from './connection';
import { getDatabaseConfig } from './config';

export interface DatabaseExecutionResult {
  changes: number;
  insertedId?: number;
}

function toPostgresParameters(sql: string): string {
  let index = 0;
  return sql.replaceAll('?', () => `$${++index}`);
}

function getSqliteDatabase(): SqliteDatabase {
  if (databaseConnection instanceof Pool) {
    throw new Error('The active database connection is not SQLite.');
  }
  return databaseConnection;
}

function getPostgresPool(): Pool {
  if (!(databaseConnection instanceof Pool)) {
    throw new Error('The active database connection is not PostgreSQL.');
  }
  return databaseConnection;
}

export async function queryDatabase<T extends QueryResultRow>(
  sql: string,
  parameters: readonly unknown[] = []
): Promise<T[]> {
  if (getDatabaseConfig().provider === 'sqlite') {
    return getSqliteDatabase()
      .prepare(sql)
      .all(...parameters) as T[];
  }

  const result = await getPostgresPool().query<T>(toPostgresParameters(sql), [...parameters]);
  return result.rows;
}

export async function queryDatabaseRow<T extends QueryResultRow>(
  sql: string,
  parameters: readonly unknown[] = []
): Promise<T | undefined> {
  const rows = await queryDatabase<T>(sql, parameters);
  return rows[0];
}

export async function executeDatabase(
  sql: string,
  parameters: readonly unknown[] = []
): Promise<DatabaseExecutionResult> {
  if (getDatabaseConfig().provider === 'sqlite') {
    const result = getSqliteDatabase()
      .prepare(sql)
      .run(...parameters);
    return {
      changes: result.changes,
      insertedId: Number(result.lastInsertRowid)
    };
  }

  const result = await getPostgresPool().query(toPostgresParameters(sql), [...parameters]);
  return { changes: result.rowCount ?? 0 };
}
