import { getMigrations } from 'better-auth/db/migration';
import { loadEnvConfig } from '@next/env';

async function main(): Promise<void> {
  loadEnvConfig(process.cwd());
  const [{ auth }, { closeAuthDatabase, getAuthDatabaseConfig }] = await Promise.all([
    import('../src/lib/auth/config'),
    import('../src/lib/auth/database')
  ]);
  try {
    const config = getAuthDatabaseConfig();
    const { runMigrations, toBeAdded, toBeCreated } = await getMigrations(auth.options);
    await runMigrations();
    console.log(
      `Authentication schema is ready (${config.provider}; ${toBeCreated.length} tables created, ${toBeAdded.length} columns added).`
    );
  } finally {
    await closeAuthDatabase();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
