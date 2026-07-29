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
          '@dnd-kit/modifiers': '1.0.0',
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

    assert.match(output, /Already removed, skipping: Clerk/);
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
