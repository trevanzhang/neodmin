const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const test = require('node:test');

const checkScript = path.join(__dirname, 'check-auth-production.mjs');

function runCheck(overrides) {
  const env = { ...process.env };
  delete env.DATABASE_URL;
  delete env.BETTER_AUTH_SECRET;
  Object.assign(env, overrides);
  return spawnSync(process.execPath, [checkScript], { env, encoding: 'utf8' });
}

test('production auth config accepts PostgreSQL with a strong secret', () => {
  const result = runCheck({
    DATABASE_URL: 'postgresql://user:password@localhost:5432/neodmin',
    BETTER_AUTH_SECRET: '0123456789abcdef0123456789abcdef'
  });

  assert.equal(result.status, 0, result.stderr);
});

test('production auth config rejects SQLite and weak secrets', () => {
  const result = runCheck({
    DATABASE_URL: 'file:./data/neodmin.db',
    BETTER_AUTH_SECRET: 'short'
  });

  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /PostgreSQL/);
  assert.match(result.stderr, /32 characters/);
});
