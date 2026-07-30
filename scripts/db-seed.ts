import { loadEnvConfig } from '@next/env';
import { Pool } from 'pg';
import { PRODUCT_CATEGORIES, type ProductCategory } from '../src/features/products/api/types';
import type { SqliteDatabase } from '../src/lib/database/connection';

interface ProductSeed {
  id: number;
  name: string;
  category: ProductCategory;
  priceCents: number;
  description: string;
  photoUrl: string;
  createdAt: string;
  updatedAt: string;
}

const PRODUCT_NAMES = [
  'Wireless Headphones',
  'Ergonomic Office Chair',
  'Cotton Crew T-Shirt',
  'Wooden Building Blocks',
  'Organic Coffee Beans',
  'TypeScript Handbook',
  'Minimalist Silver Ring',
  'Hydrating Face Cream',
  'Portable Bluetooth Speaker',
  'Standing Desk',
  'Classic Denim Jacket',
  'Remote Control Car',
  'Whole Grain Granola',
  'Design Systems Guide',
  'Gold-Plated Necklace',
  'Vitamin C Serum',
  'Mechanical Keyboard',
  'Reading Lamp',
  'Wool Blend Scarf',
  'Strategy Board Game'
] as const;

const PRODUCT_SEEDS: readonly ProductSeed[] = PRODUCT_NAMES.map((name, index) => {
  const id = index + 1;
  const createdAt = new Date(Date.UTC(2025, 0, id)).toISOString();
  return {
    id,
    name,
    category: PRODUCT_CATEGORIES[index % PRODUCT_CATEGORIES.length],
    priceCents: 1_299 + index * 875,
    description: `${name} is deterministic seed data for the persistent Product feature example.`,
    photoUrl: `https://api.slingacademy.com/public/sample-products/${id}.png`,
    createdAt,
    updatedAt: createdAt
  };
});

function seedSqlite(database: SqliteDatabase): number {
  const existing = database.prepare('SELECT COUNT(*) AS count FROM products').get() as {
    count: number;
  };
  if (existing.count > 0) return 0;

  const insert = database.prepare(`
    INSERT INTO products (
      id, name, category, price_cents, description, photo_url, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  database.transaction(() => {
    for (const product of PRODUCT_SEEDS) {
      insert.run(
        product.id,
        product.name,
        product.category,
        product.priceCents,
        product.description,
        product.photoUrl,
        product.createdAt,
        product.updatedAt
      );
    }
  })();

  return PRODUCT_SEEDS.length;
}

async function seedPostgres(pool: Pool): Promise<number> {
  const existing = await pool.query<{ count: string }>('SELECT COUNT(*) AS count FROM products');
  if (Number(existing.rows[0]?.count ?? 0) > 0) return 0;

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    for (const product of PRODUCT_SEEDS) {
      await client.query(
        `INSERT INTO products (
          id, name, category, price_cents, description, photo_url, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          product.id,
          product.name,
          product.category,
          product.priceCents,
          product.description,
          product.photoUrl,
          product.createdAt,
          product.updatedAt
        ]
      );
    }
    await client.query(
      `SELECT setval(
        pg_get_serial_sequence('products', 'id'),
        (SELECT MAX(id) FROM products),
        true
      )`
    );
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }

  return PRODUCT_SEEDS.length;
}

async function main(): Promise<void> {
  loadEnvConfig(process.cwd());
  const [{ getDatabaseConfig }, { closeDatabaseConnection, databaseConnection }] =
    await Promise.all([
      import('../src/lib/database/config'),
      import('../src/lib/database/connection')
    ]);

  try {
    const config = getDatabaseConfig();
    const count =
      config.provider === 'postgres'
        ? await seedPostgres(databaseConnection as Pool)
        : seedSqlite(databaseConnection as SqliteDatabase);
    console.log(
      count === 0
        ? `Product seed skipped (${config.provider}; table already contains data).`
        : `Seeded ${count} products (${config.provider}).`
    );
  } finally {
    await closeDatabaseConnection();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
