import { expect, test } from '@playwright/test';
import type { ProductsResponse } from '../src/features/products/api/types';

let cleanupNames: string[] = [];

test.afterEach(async ({ request }) => {
  for (const name of cleanupNames) {
    const response = await request.get('/api/products', {
      params: { page: 1, limit: 100, search: name }
    });
    if (!response.ok()) continue;

    const result = (await response.json()) as ProductsResponse;
    const matchingProducts = result.products.filter((product) => product.name === name);
    await Promise.all(
      matchingProducts.map((product) => request.delete(`/api/products/${product.id}`))
    );
  }
  cleanupNames = [];
});

test('administrator can create, update, and delete a Product', async ({ page }) => {
  const marker = Date.now();
  const originalName = `E2E Product ${marker}`;
  const updatedName = `${originalName} Updated`;
  cleanupNames = [originalName, updatedName];

  await page.goto('/en/dashboard/product');
  await expect(page.getByRole('heading', { name: 'Products', exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Add New' }).click();

  await expect(page.getByLabel('Product Name')).toBeVisible();
  await page.getByLabel('Product Name').fill(originalName);
  await page.getByLabel('Category').click();
  await page.getByRole('option', { name: 'Books' }).click();
  await page.getByLabel('Price').fill('42.50');
  await page
    .getByLabel('Description')
    .fill('Product created by the Playwright persistence smoke test.');
  await page.getByRole('button', { name: 'Add Product' }).click();

  await expect(page).toHaveURL(/\/en\/dashboard\/product$/);
  await expect(page.getByText('Product created successfully')).toBeVisible();

  let productRow = page.getByRole('row').filter({ hasText: originalName });
  await expect(productRow).toHaveCount(1);
  await productRow.getByRole('button', { name: 'Open menu' }).click();
  await page.getByRole('menuitem', { name: 'Update' }).click();

  await expect(page.getByLabel('Product Name')).toHaveValue(originalName);
  await page.getByLabel('Product Name').fill(updatedName);
  await page.getByRole('button', { name: 'Update Product' }).click();

  await expect(page).toHaveURL(/\/en\/dashboard\/product$/);
  await expect(page.getByText('Product updated successfully')).toBeVisible();

  productRow = page.getByRole('row').filter({ hasText: updatedName });
  await expect(productRow).toHaveCount(1);
  await productRow.getByRole('button', { name: 'Open menu' }).click();
  await page.getByRole('menuitem', { name: 'Delete' }).click();

  await expect(page.getByRole('heading', { name: 'Are you sure?' })).toBeVisible();
  await page.getByRole('button', { name: 'Continue' }).click();

  await expect(page.getByText('Product deleted successfully')).toBeVisible();
  await expect(productRow).toHaveCount(0);
});
