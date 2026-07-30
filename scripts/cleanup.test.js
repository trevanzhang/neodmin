const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');

const cleanupScript = path.join(__dirname, 'cleanup.js');

function writeFixture(root, relativePath, contents = '') {
  const target = path.join(root, relativePath);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, contents, 'utf8');
}

function createFixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'neodmin-cleanup-'));
  writeFixture(
    root,
    'package.json',
    JSON.stringify(
      {
        private: true,
        dependencies: {
          '@dnd-kit/core': '1.0.0',
          '@dnd-kit/sortable': '1.0.0',
          '@dnd-kit/utilities': '1.0.0'
        }
      },
      null,
      2
    )
  );
  writeFixture(
    root,
    'src/config/nav-config.ts',
    "export const navGroups = [{ items: [{ title: 'Kanban', url: '/dashboard/kanban' }] }];\n"
  );
  writeFixture(
    root,
    'src/app/[locale]/dashboard/kanban/page.tsx',
    "import KanbanViewPage from '@/features/kanban/components/kanban-view-page';\n"
  );
  writeFixture(root, 'src/features/kanban/components/kanban-view-page.tsx', 'export default null;\n');
  writeFixture(root, 'src/components/ui/kanban.tsx', 'export {};\n');
  writeFixture(
    root,
    'src/app/[locale]/dashboard/notifications/page.tsx',
    'export default null;\n'
  );
  writeFixture(root, 'src/app/[locale]/page.tsx', 'export const sentinel = true;\n');
  return root;
}

function runCleanup(root, ...args) {
  return execFileSync(process.execPath, [cleanupScript, '--force', ...args], {
    cwd: root,
    encoding: 'utf8'
  });
}

test('removes localized feature routes together with their implementation', () => {
  const root = createFixture();
  try {
    runCleanup(root, 'kanban');

    assert.equal(fs.existsSync(path.join(root, 'src/app/[locale]/dashboard/kanban')), false);
    assert.equal(fs.existsSync(path.join(root, 'src/features/kanban')), false);
    assert.equal(fs.existsSync(path.join(root, 'src/components/ui/kanban.tsx')), false);

    const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
    assert.equal(pkg.dependencies['@dnd-kit/core'], undefined);
    assert.doesNotMatch(
      fs.readFileSync(path.join(root, 'src/config/nav-config.ts'), 'utf8'),
      /dashboard\/kanban/
    );
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('--all skips integrations that are already absent', () => {
  const root = createFixture();
  try {
    const output = runCleanup(root, '--all');

    assert.match(output, /Already removed, skipping: Sentry/);
    assert.equal(fs.existsSync(path.join(root, 'src/app/page.tsx')), false);
    assert.equal(
      fs.readFileSync(path.join(root, 'src/app/[locale]/page.tsx'), 'utf8'),
      'export const sentinel = true;\n'
    );
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('standard preset removes showcase-heavy features but keeps notifications', () => {
  const root = createFixture();
  try {
    runCleanup(root, '--preset', 'standard');

    assert.equal(fs.existsSync(path.join(root, 'src/features/kanban')), false);
    assert.equal(
      fs.existsSync(path.join(root, 'src/app/[locale]/dashboard/notifications/page.tsx')),
      true
    );
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('lists supported presets with their intended removals', () => {
  const root = createFixture();
  try {
    const output = runCleanup(root, '--list-presets');

    assert.match(output, /minimal/);
    assert.match(output, /standard/);
    assert.match(output, /showcase/);
    assert.match(output, /kanban, chat, examples/);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('minimal preset dry run reports the theme it will keep', () => {
  const root = createFixture();
  try {
    writeFixture(root, 'src/styles/themes/vercel.css', "[data-theme='vercel'] {}\n");
    writeFixture(root, 'src/styles/themes/mono.css', "[data-theme='mono'] {}\n");

    const output = runCleanup(root, '--dry-run', '--preset', 'minimal');

    assert.match(output, /Would keep Vercel \(vercel\) and remove the rest/);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('minimal preset can preserve a customized default theme', () => {
  const root = createFixture();
  try {
    writeFixture(root, 'src/styles/themes/vercel.css', "[data-theme='vercel'] {}\n");
    writeFixture(root, 'src/styles/themes/mono.css', "[data-theme='mono'] {}\n");

    const output = runCleanup(
      root,
      '--dry-run',
      '--preset',
      'minimal',
      '--keep-theme',
      'mono'
    );

    assert.match(output, /Would keep Mono \(mono\) and remove the rest/);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('theme cleanup keeps the template configuration synchronized', () => {
  const root = createFixture();
  try {
    writeFixture(root, 'src/styles/themes/vercel.css', "[data-theme='vercel'] {}\n");
    writeFixture(root, 'src/styles/themes/mono.css', "[data-theme='mono'] {}\n");
    writeFixture(
      root,
      'src/components/themes/theme.config.ts',
      "export const THEMES = [{ name: 'Vercel', value: 'vercel' }, { name: 'Mono', value: 'mono' }];\n"
    );
    writeFixture(
      root,
      'neodmin.config.json',
      `${JSON.stringify({ defaultTheme: 'vercel' }, null, 2)}\n`
    );

    runCleanup(root, '--preset', 'minimal', '--keep-theme', 'mono');

    const templateConfig = JSON.parse(
      fs.readFileSync(path.join(root, 'neodmin.config.json'), 'utf8')
    );
    const themeConfig = fs.readFileSync(
      path.join(root, 'src/components/themes/theme.config.ts'),
      'utf8'
    );
    assert.equal(templateConfig.defaultTheme, 'mono');
    assert.match(themeConfig, /templateConfig\.defaultTheme/);
    assert.match(themeConfig, /value: 'mono'/);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('Sentry replacement config stays aligned with the main Next.js config', () => {
  const root = createFixture();
  try {
    const packagePath = path.join(root, 'package.json');
    const pkg = JSON.parse(fs.readFileSync(packagePath, 'utf8'));
    pkg.dependencies['@sentry/nextjs'] = '1.0.0';
    fs.writeFileSync(packagePath, JSON.stringify(pkg, null, 2) + '\n', 'utf8');

    runCleanup(root, 'sentry');

    const nextConfig = fs.readFileSync(path.join(root, 'next.config.ts'), 'utf8');
    assert.match(nextConfig, /serverExternalPackages: \['better-sqlite3'\]/);
    assert.doesNotMatch(nextConfig, /transpilePackages/);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
