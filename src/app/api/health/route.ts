import { queryDatabaseRow } from '@/lib/database/query';
import { logServerError } from '@/lib/logger';
import type { QueryResultRow } from 'pg';
import { NextResponse } from 'next/server';

interface HealthRow extends QueryResultRow {
  ok: number | string;
}

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const result = await queryDatabaseRow<HealthRow>('SELECT 1 AS ok');
    if (Number(result?.ok) !== 1) throw new Error('Database readiness query returned no result.');

    return NextResponse.json(
      {
        status: 'ok',
        checks: { database: 'ok' },
        timestamp: new Date().toISOString()
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    logServerError('health_check_failed', error);
    return NextResponse.json(
      {
        status: 'unavailable',
        checks: { database: 'failed' },
        timestamp: new Date().toISOString()
      },
      { status: 503, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
