import { existsSync, readFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';

const projectRoot = resolve(fileURLToPath(new URL('..', import.meta.url)));

function parseVersion(value) {
  const match = value.trim().match(/^v?(\d+)\.(\d+)\.(\d+)/);
  return match ? match.slice(1).map(Number) : null;
}

export function compareVersions(actual, expected) {
  const actualParts = parseVersion(actual);
  const expectedParts = parseVersion(expected);
  if (!actualParts || !expectedParts) return null;

  for (let index = 0; index < expectedParts.length; index++) {
    const difference = actualParts[index] - expectedParts[index];
    if (difference !== 0) return Math.sign(difference);
  }
  return 0;
}

export function getDatabaseTarget(databaseUrl = '') {
  const value = databaseUrl.trim();
  if (!value || value.startsWith('file:')) {
    return {
      provider: 'sqlite',
      url: value || 'file:./data/neodmin.db'
    };
  }
  if (value.startsWith('postgres://') || value.startsWith('postgresql://')) {
    return { provider: 'postgres', url: value };
  }
  return { provider: 'unsupported', url: value };
}

function getBunExecutable() {
  const npmExecutable = process.env.npm_execpath;
  return npmExecutable && basename(npmExecutable).toLowerCase().startsWith('bun')
    ? npmExecutable
    : 'bun';
}

function readPinnedVersion(root, filename) {
  return readFileSync(resolve(root, filename), 'utf8').trim();
}

function runVersion(executable) {
  const result = spawnSync(executable, ['--version'], {
    cwd: projectRoot,
    encoding: 'utf8',
    shell: false
  });
  return result.status === 0 ? result.stdout.trim() : null;
}

function createReporter(output = console) {
  let failures = 0;
  let warnings = 0;

  return {
    pass(message) {
      output.log(`[pass] ${message}`);
    },
    warn(message) {
      warnings++;
      output.warn(`[warn] ${message}`);
    },
    fail(message) {
      failures++;
      output.error(`[fail] ${message}`);
    },
    summary() {
      return { failures, warnings };
    }
  };
}

async function inspectSqlite(url, reporter, root) {
  const databasePath = resolve(root, url.slice('file:'.length));
  if (!existsSync(databasePath)) {
    reporter.fail(`SQLite database is missing at ${databasePath}. Run "bun run init".`);
    return;
  }

  let database;
  try {
    const { default: Database } = await import('better-sqlite3');
    database = new Database(databasePath, { readonly: true, fileMustExist: true });
    const tables = new Set(
      database
        .prepare("SELECT name FROM sqlite_master WHERE type = 'table'")
        .all()
        .map(({ name }) => name)
    );
    const missing = ['user', 'products', 'neodmin_migrations'].filter(
      (table) => !tables.has(table)
    );
    if (missing.length > 0) {
      reporter.fail(`SQLite schema is incomplete; missing: ${missing.join(', ')}.`);
      return;
    }
    reporter.pass('SQLite connection and Auth/Product schemas are ready.');
  } catch (error) {
    reporter.fail(`SQLite check failed: ${error instanceof Error ? error.message : String(error)}`);
  } finally {
    database?.close();
  }
}

async function inspectPostgres(url, reporter) {
  let pool;
  try {
    const { Pool } = await import('pg');
    pool = new Pool({
      connectionString: url,
      connectionTimeoutMillis: 5_000,
      max: 1
    });
    const result = await pool.query(
      `SELECT
        to_regclass('public.products') AS products,
        to_regclass('public."user"') AS users`
    );
    const row = result.rows[0];
    const missing = [];
    if (!row?.products) missing.push('products');
    if (!row?.users) missing.push('user');
    if (missing.length > 0) {
      reporter.fail(`PostgreSQL schema is incomplete; missing: ${missing.join(', ')}.`);
      return;
    }
    reporter.pass('PostgreSQL connection and Auth/Product schemas are ready.');
  } catch (error) {
    reporter.fail(
      `PostgreSQL check failed: ${error instanceof Error ? error.message : String(error)}`
    );
  } finally {
    await pool?.end();
  }
}

function validateUrl(name, value, reporter, production) {
  if (!value) {
    if (production) reporter.fail(`${name} is required for a production check.`);
    return;
  }

  try {
    const url = new URL(value);
    if (production && url.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(url.hostname)) {
      reporter.warn(`${name} should use HTTPS outside local environments.`);
    } else {
      reporter.pass(`${name} is a valid URL.`);
    }
  } catch {
    reporter.fail(`${name} must be an absolute URL.`);
  }
}

export async function runDoctor({
  root = projectRoot,
  production = false,
  output = console,
  loadEnvironment = true,
  inspectDatabase = true
} = {}) {
  const reporter = createReporter(output);
  output.log(`Neodmin doctor (${production ? 'production' : 'development'})`);

  if (!existsSync(resolve(root, 'package.json'))) {
    reporter.fail('Run this command from the Neodmin repository.');
    return reporter.summary();
  }

  const pinnedBun = readPinnedVersion(root, '.bun-version');
  const bunVersion = runVersion(getBunExecutable());
  if (!bunVersion) {
    reporter.fail(`Bun ${pinnedBun} is required but could not be executed.`);
  } else if (compareVersions(bunVersion, pinnedBun) !== 0) {
    reporter.fail(`Bun ${pinnedBun} is required; found ${bunVersion}.`);
  } else {
    reporter.pass(`Bun ${bunVersion} matches the pinned version.`);
  }

  const minimumNode = readPinnedVersion(root, '.nvmrc');
  const nodeComparison = compareVersions(process.version, minimumNode);
  if (nodeComparison === null || nodeComparison < 0) {
    reporter.fail(`Node.js ${minimumNode} or newer is required; found ${process.version}.`);
  } else {
    reporter.pass(`Node.js ${process.version.replace(/^v/, '')} satisfies ${minimumNode} or newer.`);
  }

  if (!existsSync(resolve(root, 'node_modules'))) {
    reporter.fail('Dependencies are missing. Run "bun install --frozen-lockfile".');
  } else {
    reporter.pass('Dependencies are installed.');
  }

  if (!existsSync(resolve(root, 'bun.lock'))) {
    reporter.fail('bun.lock is missing.');
  } else {
    reporter.pass('bun.lock is present.');
  }

  const foreignLocks = ['package-lock.json', 'pnpm-lock.yaml', 'yarn.lock'].filter((filename) =>
    existsSync(resolve(root, filename))
  );
  if (foreignLocks.length > 0) {
    reporter.warn(`Remove unsupported package-manager locks: ${foreignLocks.join(', ')}.`);
  }

  if (!existsSync(resolve(root, '.env.local'))) {
    reporter.warn('.env.local is missing. Run "bun run init" or copy env.example.txt.');
  } else {
    reporter.pass('.env.local is present.');
  }

  if (loadEnvironment && existsSync(resolve(root, 'node_modules'))) {
    try {
      const nextEnv = await import('@next/env');
      const loadEnvConfig = nextEnv.loadEnvConfig ?? nextEnv.default?.loadEnvConfig;
      if (!loadEnvConfig) throw new Error('@next/env did not expose loadEnvConfig.');
      loadEnvConfig(root);
    } catch (error) {
      reporter.fail(
        `Environment loading failed: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }

  const database = getDatabaseTarget(process.env.DATABASE_URL);
  if (database.provider === 'unsupported') {
    reporter.fail('DATABASE_URL must use file:, postgres://, or postgresql://.');
  } else {
    reporter.pass(`Database provider: ${database.provider}.`);
  }

  const secret = process.env.BETTER_AUTH_SECRET?.trim() ?? '';
  if (production && secret.length < 32) {
    reporter.fail('BETTER_AUTH_SECRET must contain at least 32 characters for production.');
  } else if (secret && secret.length < 32) {
    reporter.warn('BETTER_AUTH_SECRET is shorter than the production minimum of 32 characters.');
  } else if (secret) {
    reporter.pass('BETTER_AUTH_SECRET meets the production length requirement.');
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL?.trim() ?? '';
  const authUrl = process.env.BETTER_AUTH_URL?.trim() ?? '';
  validateUrl('NEXT_PUBLIC_APP_URL', appUrl, reporter, production);
  validateUrl('BETTER_AUTH_URL', authUrl, reporter, production);
  if (appUrl && authUrl && appUrl.replace(/\/$/, '') !== authUrl.replace(/\/$/, '')) {
    reporter.warn('NEXT_PUBLIC_APP_URL and BETTER_AUTH_URL use different origins.');
  }

  if (production && database.provider !== 'postgres') {
    reporter.fail('Production requires PostgreSQL.');
  }

  if (inspectDatabase && database.provider !== 'unsupported' && existsSync(resolve(root, 'node_modules'))) {
    if (database.provider === 'sqlite') {
      await inspectSqlite(database.url, reporter, root);
    } else {
      await inspectPostgres(database.url, reporter);
    }
  }

  const summary = reporter.summary();
  if (summary.failures > 0) {
    output.error(`Doctor found ${summary.failures} failure(s) and ${summary.warnings} warning(s).`);
  } else {
    output.log(`Doctor passed with ${summary.warnings} warning(s).`);
  }
  return summary;
}

function printHelp() {
  console.log(`Usage: bun run doctor [--production]

Checks the pinned runtimes, dependencies, environment, database provider,
database connectivity, and the minimum Auth/Product schema.

Options:
  --production  Apply production requirements such as PostgreSQL, public URLs,
                and a strong Better Auth secret
  --help        Show this help`);
}

async function main() {
  const args = new Set(process.argv.slice(2));
  if (args.has('--help')) {
    printHelp();
    return;
  }

  const summary = await runDoctor({ production: args.has('--production') });
  if (summary.failures > 0) process.exitCode = 1;
}

const isMain =
  process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isMain) {
  main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
