import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createInterface } from 'node:readline/promises';

const projectRoot = resolve(fileURLToPath(new URL('..', import.meta.url)));
const CONFIG_FILE = 'neodmin.config.json';
const LOCALES = ['en', 'zh'];
const THEMES = [
  'claude',
  'neobrutualism',
  'supabase',
  'vercel',
  'mono',
  'notebook',
  'light-green',
  'zen',
  'astro-vista',
  'whatsapp'
];
const PRESETS = ['showcase', 'standard', 'minimal'];

function requireChoice(label, value, choices) {
  if (!choices.includes(value)) {
    throw new Error(`${label} must be one of: ${choices.join(', ')}.`);
  }
}

export function validateTemplateConfig(config) {
  if (typeof config.appName !== 'string' || config.appName.trim().length === 0) {
    throw new Error('Application name is required.');
  }
  if (config.appName.trim().length > 80) {
    throw new Error('Application name must contain at most 80 characters.');
  }
  if (typeof config.description !== 'string' || config.description.trim().length === 0) {
    throw new Error('Description is required.');
  }
  if (config.description.trim().length > 240) {
    throw new Error('Description must contain at most 240 characters.');
  }

  let repositoryUrl;
  try {
    repositoryUrl = new URL(config.repositoryUrl);
  } catch {
    throw new Error('Repository URL must be a valid HTTP(S) URL.');
  }
  if (!['http:', 'https:'].includes(repositoryUrl.protocol)) {
    throw new Error('Repository URL must be a valid HTTP(S) URL.');
  }

  requireChoice('Default locale', config.defaultLocale, LOCALES);
  requireChoice('Default theme', config.defaultTheme, THEMES);

  return {
    $schema: './neodmin.config.schema.json',
    appName: config.appName.trim(),
    description: config.description.trim(),
    repositoryUrl: repositoryUrl.toString().replace(/\/$/, ''),
    defaultLocale: config.defaultLocale,
    defaultTheme: config.defaultTheme
  };
}

export function applyCustomization(root, values, { dryRun = false } = {}) {
  const configPath = resolve(root, CONFIG_FILE);
  const current = JSON.parse(readFileSync(configPath, 'utf8'));
  const next = validateTemplateConfig({
    ...current,
    ...Object.fromEntries(Object.entries(values).filter(([, value]) => value !== undefined))
  });
  const themesDirectory = resolve(root, 'src/styles/themes');
  if (
    existsSync(themesDirectory) &&
    !existsSync(resolve(themesDirectory, `${next.defaultTheme}.css`))
  ) {
    throw new Error(
      `Theme "${next.defaultTheme}" is not installed. Choose one of the CSS files in src/styles/themes.`
    );
  }
  const changed = JSON.stringify(current) !== JSON.stringify(next);

  if (changed && !dryRun) {
    writeFileSync(configPath, `${JSON.stringify(next, null, 2)}\n`, 'utf8');
  }

  return { changed, config: next };
}

function getBunExecutable() {
  const npmExecutable = process.env.npm_execpath;
  return npmExecutable && basename(npmExecutable).toLowerCase().startsWith('bun')
    ? npmExecutable
    : 'bun';
}

function runCleanupPreset(preset, defaultTheme, dryRun) {
  if (preset === 'showcase') return;

  const args = ['run', 'cleanup', '--preset', preset, '--keep-theme', defaultTheme];
  if (dryRun) args.push('--dry-run');
  const result = spawnSync(getBunExecutable(), args, {
    cwd: projectRoot,
    encoding: 'utf8',
    shell: false,
    stdio: 'inherit'
  });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`Cleanup preset "${preset}" failed.`);
}

async function promptForValues(current) {
  const prompt = createInterface({ input: process.stdin, output: process.stdout });
  const ask = async (label, value) => (await prompt.question(`${label} [${value}]: `)).trim() || value;

  try {
    console.log('\nCustomize the application identity and defaults.\n');
    const values = {
      appName: await ask('Application name', current.appName),
      description: await ask('Description', current.description),
      repositoryUrl: await ask('Repository URL', current.repositoryUrl),
      defaultLocale: await ask(`Default locale (${LOCALES.join('/')})`, current.defaultLocale),
      defaultTheme: await ask(`Default theme (${THEMES.join('/')})`, current.defaultTheme)
    };
    const preset = await ask(`Cleanup preset (${PRESETS.join('/')})`, 'showcase');
    requireChoice('Cleanup preset', preset, PRESETS);

    const validated = validateTemplateConfig({ ...current, ...values });
    console.log('\nProposed configuration:');
    console.log(JSON.stringify(validated, null, 2));
    console.log(`Cleanup preset: ${preset}`);
    const confirmation = (await prompt.question('\nApply these changes? (y/N) ')).trim().toLowerCase();
    return confirmation === 'y' ? { values, preset } : null;
  } finally {
    prompt.close();
  }
}

function printHelp() {
  console.log(`Usage:
  bun run customize
  bun run customize -- --app-name "Acme Admin" --repository-url https://github.com/acme/admin

Options:
  --app-name <name>
  --description <text>
  --repository-url <url>
  --default-locale <en|zh>
  --default-theme <${THEMES.join('|')}>
  --preset <showcase|standard|minimal>
  --dry-run
  --help

Running without configuration options starts the interactive customizer.
The showcase preset keeps every optional feature.`);
}

async function main() {
  const { values } = parseArgs({
    options: {
      'app-name': { type: 'string' },
      description: { type: 'string' },
      'repository-url': { type: 'string' },
      'default-locale': { type: 'string' },
      'default-theme': { type: 'string' },
      preset: { type: 'string', default: 'showcase' },
      'dry-run': { type: 'boolean', default: false },
      help: { type: 'boolean', default: false }
    },
    strict: true
  });

  if (values.help) {
    printHelp();
    return;
  }

  const providedValues = {
    appName: values['app-name'],
    description: values.description,
    repositoryUrl: values['repository-url'],
    defaultLocale: values['default-locale'],
    defaultTheme: values['default-theme']
  };
  let preset = values.preset;

  if (Object.values(providedValues).every((value) => value === undefined)) {
    const current = JSON.parse(readFileSync(resolve(projectRoot, CONFIG_FILE), 'utf8'));
    const answer = await promptForValues(current);
    if (!answer) {
      console.log('\nCustomization cancelled.');
      return;
    }
    Object.assign(providedValues, answer.values);
    preset = answer.preset;
  }

  requireChoice('Cleanup preset', preset, PRESETS);
  const result = applyCustomization(projectRoot, providedValues, { dryRun: values['dry-run'] });

  console.log(
    values['dry-run']
      ? `\n[dry-run] ${result.changed ? 'Would update' : 'No update needed for'} ${CONFIG_FILE}.`
      : `\n${result.changed ? 'Updated' : 'No changes needed in'} ${CONFIG_FILE}.`
  );
  console.log(JSON.stringify(result.config, null, 2));
  runCleanupPreset(preset, result.config.defaultTheme, values['dry-run']);

  if (!values['dry-run']) {
    console.log('\nCustomization complete. Run "bun run check" before committing.');
  }
}

const isMain =
  process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isMain) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}
