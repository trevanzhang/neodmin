import { copyFileSync, existsSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';

const projectRoot = resolve(fileURLToPath(new URL('..', import.meta.url)));

export function ensureLocalEnvironment(root = projectRoot, output = console) {
  const destination = resolve(root, '.env.local');
  if (existsSync(destination)) {
    output.log('[keep] .env.local already exists; no values were overwritten.');
    return false;
  }

  const source = resolve(root, 'env.example.txt');
  if (!existsSync(source)) {
    throw new Error('env.example.txt is missing.');
  }
  copyFileSync(source, destination);
  output.log('[create] Copied env.example.txt to .env.local.');
  return true;
}

function getBunExecutable() {
  const npmExecutable = process.env.npm_execpath;
  return npmExecutable && basename(npmExecutable).toLowerCase().startsWith('bun')
    ? npmExecutable
    : 'bun';
}

function runBunScript(name) {
  const result = spawnSync(getBunExecutable(), ['run', name], {
    cwd: projectRoot,
    encoding: 'utf8',
    shell: false,
    stdio: 'inherit'
  });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`"bun run ${name}" failed.`);
}

function printHelp() {
  console.log(`Usage: bun run init

Safely prepares a fresh Neodmin checkout:
  1. Creates .env.local when it is absent
  2. Applies Auth and application migrations
  3. Seeds the development administrator and Product examples
  4. Runs the environment doctor

The command is idempotent and never overwrites an existing .env.local file.`);
}

async function main() {
  if (process.argv.includes('--help')) {
    printHelp();
    return;
  }

  if (!existsSync(resolve(projectRoot, 'node_modules'))) {
    throw new Error('Dependencies are missing. Run "bun install --frozen-lockfile" first.');
  }

  console.log('Initializing Neodmin...');
  ensureLocalEnvironment(projectRoot);
  runBunScript('setup');
  runBunScript('doctor');
  console.log('\nNeodmin is ready. Start it with "bun run dev".');
}

const isMain =
  process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isMain) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}
