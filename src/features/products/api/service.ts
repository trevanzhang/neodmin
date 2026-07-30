import 'server-only';

import { requireCurrentSession } from '@/lib/auth/session';
import {
  deleteProductRecord,
  findProductRecord,
  insertProductRecord,
  listProductRecords,
  updateProductRecord
} from './repository';
import type {
  ProductByIdResponse,
  ProductDeleteResponse,
  ProductFilters,
  ProductMutationPayload,
  ProductMutationResponse,
  ProductsResponse
} from './types';

export async function getProducts(filters: ProductFilters): Promise<ProductsResponse> {
  await requireCurrentSession();
  const result = await listProductRecords(filters);
  return {
    success: true,
    time: new Date().toISOString(),
    message: 'Products loaded successfully',
    total_products: result.total,
    offset: result.offset,
    limit: result.limit,
    products: result.products
  };
}

export async function getProductById(id: number): Promise<ProductByIdResponse> {
  await requireCurrentSession();
  const product = await findProductRecord(id);
  return product
    ? {
        success: true,
        time: new Date().toISOString(),
        message: `Product with ID ${id} found`,
        product
      }
    : { success: false, message: `Product with ID ${id} not found` };
}

export async function createProduct(
  data: ProductMutationPayload
): Promise<ProductMutationResponse> {
  await requireCurrentSession();
  return {
    success: true,
    message: 'Product created successfully',
    product: await insertProductRecord(data)
  };
}

export async function updateProduct(
  id: number,
  data: ProductMutationPayload
): Promise<ProductMutationResponse> {
  await requireCurrentSession();
  const product = await updateProductRecord(id, data);
  return product
    ? { success: true, message: 'Product updated successfully', product }
    : { success: false, message: `Product with ID ${id} not found` };
}

export async function deleteProduct(id: number): Promise<ProductDeleteResponse> {
  await requireCurrentSession();
  const deleted = await deleteProductRecord(id);
  return {
    success: deleted,
    message: deleted ? 'Product deleted successfully' : `Product with ID ${id} not found`
  };
}
