const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');

test('initializer creates .env.local once and preserves existing values', async () => {
  const { ensureLocalEnvironment } = await import('./init.mjs');
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'neodmin-init-'));
  const output = { log() {} };

  try {
    fs.writeFileSync(path.join(root, 'env.example.txt'), 'EXAMPLE=true\n');
    assert.equal(ensureLocalEnvironment(root, output), true);
    assert.equal(fs.readFileSync(path.join(root, '.env.local'), 'utf8'), 'EXAMPLE=true\n');

    fs.writeFileSync(path.join(root, '.env.local'), 'CUSTOM=true\n');
    assert.equal(ensureLocalEnvironment(root, output), false);
    assert.equal(fs.readFileSync(path.join(root, '.env.local'), 'utf8'), 'CUSTOM=true\n');
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('doctor version comparison handles exact, newer, and older runtimes', async () => {
  const { compareVersions } = await import('./doctor.mjs');

  assert.equal(compareVersions('1.3.14', '1.3.14'), 0);
  assert.equal(compareVersions('v22.21.0', '22.20.0'), 1);
  assert.equal(compareVersions('22.19.9', '22.20.0'), -1);
  assert.equal(compareVersions('not-a-version', '22.20.0'), null);
});

test('doctor recognizes supported database providers', async () => {
  const { getDatabaseTarget } = await import('./doctor.mjs');

  assert.deepEqual(getDatabaseTarget(), {
    provider: 'sqlite',
    url: 'file:./data/neodmin.db'
  });
  assert.deepEqual(getDatabaseTarget('file:./data/custom.db'), {
    provider: 'sqlite',
    url: 'file:./data/custom.db'
  });
  assert.equal(getDatabaseTarget('postgresql://localhost/neodmin').provider, 'postgres');
  assert.equal(getDatabaseTarget('mysql://localhost/neodmin').provider, 'unsupported');
});
