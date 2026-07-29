const databaseUrl = process.env.DATABASE_URL?.trim() ?? '';
const secret = process.env.BETTER_AUTH_SECRET?.trim() ?? '';
const errors = [];

if (!databaseUrl.startsWith('postgres://') && !databaseUrl.startsWith('postgresql://')) {
  errors.push('DATABASE_URL must use PostgreSQL in production.');
}

if (secret.length < 32) {
  errors.push('BETTER_AUTH_SECRET must contain at least 32 characters in production.');
}

if (errors.length > 0) {
  console.error(`Authentication configuration error:\n- ${errors.join('\n- ')}`);
  process.exit(1);
}

console.log('Production authentication configuration is valid.');
