const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');

const initialConfig = {
  $schema: './neodmin.config.schema.json',
  appName: 'Neodmin',
  description: 'Starter description',
  repositoryUrl: 'https://github.com/example/neodmin',
  defaultLocale: 'zh',
  defaultTheme: 'vercel'
};

function createFixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'neodmin-customize-'));
  fs.writeFileSync(
    path.join(root, 'neodmin.config.json'),
    `${JSON.stringify(initialConfig, null, 2)}\n`
  );
  return root;
}

test('customizer updates application identity and defaults', async () => {
  const { applyCustomization } = await import('./customize.mjs');
  const root = createFixture();

  try {
    const result = applyCustomization(root, {
      appName: 'Acme Admin',
      repositoryUrl: 'https://github.com/acme/admin/',
      defaultLocale: 'en',
      defaultTheme: 'supabase'
    });
    const saved = JSON.parse(fs.readFileSync(path.join(root, 'neodmin.config.json'), 'utf8'));

    assert.equal(result.changed, true);
    assert.equal(saved.appName, 'Acme Admin');
    assert.equal(saved.repositoryUrl, 'https://github.com/acme/admin');
    assert.equal(saved.defaultLocale, 'en');
    assert.equal(saved.defaultTheme, 'supabase');
    assert.equal(saved.description, initialConfig.description);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('customizer dry run validates without writing', async () => {
  const { applyCustomization } = await import('./customize.mjs');
  const root = createFixture();

  try {
    const before = fs.readFileSync(path.join(root, 'neodmin.config.json'), 'utf8');
    const result = applyCustomization(root, { appName: 'Preview Admin' }, { dryRun: true });

    assert.equal(result.changed, true);
    assert.equal(result.config.appName, 'Preview Admin');
    assert.equal(fs.readFileSync(path.join(root, 'neodmin.config.json'), 'utf8'), before);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('customizer rejects unsupported locales and unsafe repository URLs', async () => {
  const { applyCustomization } = await import('./customize.mjs');
  const root = createFixture();

  try {
    assert.throws(
      () => applyCustomization(root, { defaultLocale: 'fr' }),
      /Default locale must be one of/
    );
    assert.throws(
      () => applyCustomization(root, { repositoryUrl: 'javascript:alert(1)' }),
      /valid HTTP\(S\) URL/
    );
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('customizer rejects themes removed from a derived project', async () => {
  const { applyCustomization } = await import('./customize.mjs');
  const root = createFixture();

  try {
    fs.mkdirSync(path.join(root, 'src/styles/themes'), { recursive: true });
    fs.writeFileSync(path.join(root, 'src/styles/themes/vercel.css'), '');

    assert.throws(
      () => applyCustomization(root, { defaultTheme: 'supabase' }),
      /Theme "supabase" is not installed/
    );
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
