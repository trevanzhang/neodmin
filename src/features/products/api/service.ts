// ============================================================
// Product Service — server-side Data Access Layer
// ============================================================
// Server Components and Route Handlers call this module directly.
// Browser queries and mutations use client.ts, which calls the Route Handlers.
//
// Pick your pattern and replace the function bodies below:
//
// Replace the mock calls below with your ORM or upstream API. Keep this module
// server-only so RSC prefetching never makes an HTTP request back into this app.
//
// Current: Mock (in-memory fake data for demo/prototyping)
// ============================================================

import 'server-only';

import { fakeProducts } from '@/constants/mock-api';
import type {
  ProductFilters,
  ProductsResponse,
  ProductByIdResponse,
  ProductMutationPayload
} from './types';

export async function getProducts(filters: ProductFilters): Promise<ProductsResponse> {
  return fakeProducts.getProducts(filters);
}

export async function getProductById(id: number): Promise<ProductByIdResponse> {
  return fakeProducts.getProductById(id);
}

export async function createProduct(data: ProductMutationPayload) {
  return fakeProducts.createProduct(data);
}

export async function updateProduct(id: number, data: ProductMutationPayload) {
  return fakeProducts.updateProduct(id, data);
}

export async function deleteProduct(id: number) {
  return fakeProducts.deleteProduct(id);
}
