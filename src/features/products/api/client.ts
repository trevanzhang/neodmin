import { ApiClientError, apiClient } from '@/lib/api-client';
import type {
  ProductByIdResponse,
  ProductDeleteResponse,
  ProductFilters,
  ProductMutationPayload,
  ProductMutationResponse,
  ProductsResponse
} from './types';

function toSearchParams(filters: ProductFilters) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined) params.set(key, String(value));
  }
  return params;
}

export function getProducts(filters: ProductFilters): Promise<ProductsResponse> {
  return apiClient(`/products?${toSearchParams(filters)}`);
}

export async function getProductById(id: number): Promise<ProductByIdResponse> {
  try {
    return await apiClient(`/products/${id}`);
  } catch (error) {
    if (error instanceof ApiClientError && error.status === 404) {
      return { success: false, message: error.message };
    }
    throw error;
  }
}

export function createProduct(data: ProductMutationPayload): Promise<ProductMutationResponse> {
  return apiClient<ProductMutationResponse>('/products', {
    method: 'POST',
    body: JSON.stringify(data)
  });
}

export function updateProduct(
  id: number,
  data: ProductMutationPayload
): Promise<ProductMutationResponse> {
  return apiClient<ProductMutationResponse>(`/products/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  });
}

export function deleteProduct(id: number): Promise<ProductDeleteResponse> {
  return apiClient<ProductDeleteResponse>(`/products/${id}`, { method: 'DELETE' });
}
