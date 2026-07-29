import { loadEnvConfig } from '@next/env';
import { APIError } from 'better-auth/api';

const DEFAULT_EMAIL = 'admin@example.com';
const DEFAULT_NAME = 'Demo Admin';
const DEFAULT_PASSWORD = 'ChangeMe123!';

function getSeedValues(requireExplicitValues: boolean) {
  const email =
    process.env.AUTH_SEED_EMAIL?.trim() || (requireExplicitValues ? '' : DEFAULT_EMAIL);
  const name = process.env.AUTH_SEED_NAME?.trim() || (requireExplicitValues ? '' : DEFAULT_NAME);
  const password =
    process.env.AUTH_SEED_PASSWORD?.trim() || (requireExplicitValues ? '' : DEFAULT_PASSWORD);

  if (!email || !name || !password) {
    throw new Error(
      'Set AUTH_SEED_EMAIL, AUTH_SEED_NAME, and AUTH_SEED_PASSWORD before seeding PostgreSQL or production.'
    );
  }

  return { email, name, password };
}

async function main(): Promise<void> {
  loadEnvConfig(process.cwd());
  const [{ auth }, { closeAuthDatabase, getAuthDatabaseConfig }] = await Promise.all([
    import('../src/lib/auth/config'),
    import('../src/lib/auth/database')
  ]);
  try {
    const config = getAuthDatabaseConfig();
    const values = getSeedValues(
      config.provider === 'postgres' || process.env.NODE_ENV === 'production'
    );

    try {
      await auth.api.createUser({
        body: {
          ...values,
          role: 'admin'
        }
      });
      console.log(`Created ${config.provider} admin user: ${values.email}`);
    } catch (error) {
      if (
        error instanceof APIError &&
        (error.body?.code === 'USER_ALREADY_EXISTS' ||
          error.message.toLowerCase().includes('already exists'))
      ) {
        console.log(`Admin seed skipped; ${values.email} already exists.`);
        return;
      }
      throw error;
    }
  } finally {
    await closeAuthDatabase();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
