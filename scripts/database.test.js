const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const Database = require('better-sqlite3');

const bunExecutable =
  process.env.npm_execpath && /(?:^|[\\/])bun(?:\.exe)?$/.test(process.env.npm_execpath)
    ? process.env.npm_execpath
    : process.platform === 'win32'
      ? 'bun.exe'
      : 'bun';

function spawnScript(script, env) {
  return spawnSync(bunExecutable, ['run', script], {
    cwd: path.join(__dirname, '..'),
    env,
    encoding: 'utf8'
  });
}

function runScript(script, env) {
  const result = spawnScript(script, env);
  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
  return result;
}

test('Product migrations, seed, and repository are persistent and idempotent', () => {
  const temporaryDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'neodmin-database-test-'));
  const databasePath = path.join(temporaryDirectory, 'neodmin.db');
  const env = {
    ...process.env,
    NODE_ENV: 'test',
    DATABASE_URL: `file:${databasePath.replaceAll('\\', '/')}`
  };

  try {
    runScript('db:migrate', env);
    runScript('db:migrate', env);
    runScript('db:seed', env);
    runScript('db:seed', env);
    runScript('db:check', env);
    runScript('db:reset', env);

    const database = new Database(databasePath, { readonly: true });
    try {
      const productCount = database.prepare('SELECT COUNT(*) AS count FROM products').get().count;
      const migrationCount = database
        .prepare('SELECT COUNT(*) AS count FROM neodmin_migrations')
        .get().count;
      const nonIntegerPrices = database
        .prepare("SELECT COUNT(*) AS count FROM products WHERE typeof(price_cents) != 'integer'")
        .get().count;

      assert.equal(productCount, 20);
      assert.equal(migrationCount, 2);
      assert.equal(nonIntegerPrices, 0);
    } finally {
      database.close();
    }
  } finally {
    const resolvedTemporaryDirectory = path.resolve(temporaryDirectory);
    assert.equal(path.dirname(databasePath), resolvedTemporaryDirectory);
    fs.rmSync(resolvedTemporaryDirectory, { recursive: true, force: true });
  }
});

test('PostgreSQL Product reset requires an explicit safety opt-in', () => {
  const env = {
    ...process.env,
    NODE_ENV: 'test',
    DATABASE_URL: 'postgresql://postgres:postgres@127.0.0.1:1/neodmin'
  };
  delete env.DB_ALLOW_RESET;

  const result = spawnScript('db:reset', env);
  assert.notEqual(result.status, 0);
  assert.match(`${result.stdout}\n${result.stderr}`, /DB_ALLOW_RESET=true/);
});
