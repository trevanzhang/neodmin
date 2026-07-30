import { spawnSync } from 'node:child_process';
import { basename, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const projectRoot = resolve(fileURLToPath(new URL('..', import.meta.url)));

function getBunExecutable() {
  const npmExecutable = process.env.npm_execpath;
  return npmExecutable && basename(npmExecutable).toLowerCase().startsWith('bun')
    ? npmExecutable
    : 'bun';
}

function main() {
  const result = spawnSync(
    getBunExecutable(),
    ['run', 'test:e2e', '--project=chromium', '--grep', '@preview'],
    {
      cwd: projectRoot,
      shell: false,
      stdio: 'inherit',
      env: { ...process.env, CAPTURE_PREVIEW: 'true' }
    }
  );
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error('Dashboard preview capture failed.');
  console.log('Updated public/neodmin-dashboard.png.');
}

const isMain =
  process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isMain) {
  try {
    main();
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}
