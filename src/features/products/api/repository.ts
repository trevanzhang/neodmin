import type { QueryResultRow } from 'pg';
import { getDatabaseConfig } from '@/lib/database/config';
import { executeDatabase, queryDatabase, queryDatabaseRow } from '@/lib/database/query';
import {
  PRODUCT_CATEGORIES,
  type Product,
  type ProductCategory,
  type ProductFilters,
  type ProductMutationPayload
} from './types';

interface ProductRow extends QueryResultRow {
  id: number;
  name: string;
  category: string;
  price_cents: number | string;
  description: string;
  photo_url: string;
  created_at: Date | string;
  updated_at: Date | string;
}

interface ProductCountRow extends QueryResultRow {
  count: number | string;
}

export interface ProductListResult {
  products: Product[];
  total: number;
  offset: number;
  limit: number;
}

const DEFAULT_PRODUCT_PHOTO_URL = 'https://api.slingacademy.com/public/sample-products/1.png';
const PRODUCT_CATEGORY_SET = new Set<string>(PRODUCT_CATEGORIES);
const SORT_COLUMNS = {
  name: 'name',
  category: 'category',
  price: 'price_cents',
  created_at: 'created_at',
  updated_at: 'updated_at'
} as const;

function toIsoString(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function toProduct(row: ProductRow): Product {
  return {
    id: Number(row.id),
    name: row.name,
    category: row.category as ProductCategory,
    price: Number(row.price_cents) / 100,
    description: row.description,
    photo_url: row.photo_url,
    created_at: toIsoString(row.created_at),
    updated_at: toIsoString(row.updated_at)
  };
}

function toPriceCents(price: number): number {
  return Math.round((price + Number.EPSILON) * 100);
}

function getCategories(value: string | undefined): ProductCategory[] {
  if (!value) return [];
  return value
    .split(/[.,]/)
    .map((category) => category.trim())
    .filter((category): category is ProductCategory => PRODUCT_CATEGORY_SET.has(category));
}

function getSort(value: string | undefined): { column: string; direction: 'ASC' | 'DESC' } {
  if (value) {
    try {
      const [sort] = JSON.parse(value) as Array<{ id: string; desc: boolean }>;
      const column = SORT_COLUMNS[sort?.id as keyof typeof SORT_COLUMNS];
      if (column) return { column, direction: sort.desc ? 'DESC' : 'ASC' };
    } catch {
      // Route validation normally prevents malformed JSON. Keep repository calls safe as well.
    }
  }
  return { column: 'created_at', direction: 'DESC' };
}

function normalizePagination(filters: ProductFilters): {
  page: number;
  limit: number;
  offset: number;
} {
  const page =
    Number.isInteger(filters.page) && Number(filters.page) > 0 ? Number(filters.page) : 1;
  const requestedLimit =
    Number.isInteger(filters.limit) && Number(filters.limit) > 0 ? Number(filters.limit) : 10;
  const limit = Math.min(requestedLimit, 100);
  return { page, limit, offset: (page - 1) * limit };
}

export async function listProductRecords(filters: ProductFilters): Promise<ProductListResult> {
  const { limit, offset } = normalizePagination(filters);
  const categories = getCategories(filters.categories);
  const conditions: string[] = [];
  const parameters: unknown[] = [];

  if (categories.length > 0) {
    conditions.push(`category IN (${categories.map(() => '?').join(', ')})`);
    parameters.push(...categories);
  }

  if (filters.search?.trim()) {
    const search = `%${filters.search.trim()}%`;
    conditions.push(
      '(LOWER(name) LIKE LOWER(?) OR LOWER(description) LIKE LOWER(?) OR LOWER(category) LIKE LOWER(?))'
    );
    parameters.push(search, search, search);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const { column, direction } = getSort(filters.sort);
  const [countRow, rows] = await Promise.all([
    queryDatabaseRow<ProductCountRow>(
      `SELECT COUNT(*) AS count FROM products ${where}`,
      parameters
    ),
    queryDatabase<ProductRow>(
      `SELECT
        id, name, category, price_cents, description, photo_url, created_at, updated_at
      FROM products
      ${where}
      ORDER BY ${column} ${direction}, id ASC
      LIMIT ? OFFSET ?`,
      [...parameters, limit, offset]
    )
  ]);

  return {
    products: rows.map(toProduct),
    total: Number(countRow?.count ?? 0),
    offset,
    limit
  };
}

export async function findProductRecord(id: number): Promise<Product | null> {
  const row = await queryDatabaseRow<ProductRow>(
    `SELECT
      id, name, category, price_cents, description, photo_url, created_at, updated_at
    FROM products
    WHERE id = ?`,
    [id]
  );
  return row ? toProduct(row) : null;
}

export async function insertProductRecord(data: ProductMutationPayload): Promise<Product> {
  const now = new Date().toISOString();
  const parameters = [
    data.name,
    data.category,
    toPriceCents(data.price),
    data.description,
    DEFAULT_PRODUCT_PHOTO_URL,
    now,
    now
  ];

  let id: number;
  if (getDatabaseConfig().provider === 'postgres') {
    const row = await queryDatabaseRow<{ id: number } & QueryResultRow>(
      `INSERT INTO products (
        name, category, price_cents, description, photo_url, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
      RETURNING id`,
      parameters
    );
    if (!row) throw new Error('Product insert did not return an id.');
    id = Number(row.id);
  } else {
    const result = await executeDatabase(
      `INSERT INTO products (
        name, category, price_cents, description, photo_url, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      parameters
    );
    if (!result.insertedId) throw new Error('Product insert did not return an id.');
    id = result.insertedId;
  }

  const product = await findProductRecord(id);
  if (!product) throw new Error('Created product could not be loaded.');
  return product;
}

export async function updateProductRecord(
  id: number,
  data: ProductMutationPayload
): Promise<Product | null> {
  const result = await executeDatabase(
    `UPDATE products
    SET name = ?, category = ?, price_cents = ?, description = ?, updated_at = ?
    WHERE id = ?`,
    [
      data.name,
      data.category,
      toPriceCents(data.price),
      data.description,
      new Date().toISOString(),
      id
    ]
  );
  return result.changes > 0 ? findProductRecord(id) : null;
}

export async function deleteProductRecord(id: number): Promise<boolean> {
  const result = await executeDatabase('DELETE FROM products WHERE id = ?', [id]);
  return result.changes > 0;
}
