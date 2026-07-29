// ============================================================
// Route Handler — Products (list + create)
// ============================================================
// Used with Pattern 2 (Route Handlers + ORM) or Pattern 3 (BFF).
//
// Fullstack (ORM): Replace fakeProducts calls with your ORM
//   const products = await db.query.products.findMany({ ... })
//
// BFF (proxy): Replace with fetch to your external backend
//   const res = await fetch(`${BACKEND_URL}/products?${searchParams}`, {
//     headers: { Authorization: `Bearer ${token}` }
//   })
//   return NextResponse.json(await res.json())
//
// Current: Mock (in-memory fake data for demo/prototyping)
// ============================================================

import { createProduct, getProducts } from '@/features/products/api/service';
import {
  productFiltersSchema,
  productMutationPayloadSchema
} from '@/features/products/api/schemas';
import { parseJsonBody, parseSearchParams, requireDemoMutationAccess } from '@/lib/api-route';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const parsed = parseSearchParams(request.nextUrl.searchParams, productFiltersSchema);
  if (!parsed.success) return parsed.response;

  const data = await getProducts(parsed.data);
  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  const denied = requireDemoMutationAccess();
  if (denied) return denied;

  const parsed = await parseJsonBody(request, productMutationPayloadSchema);
  if (!parsed.success) return parsed.response;

  const data = await createProduct(parsed.data);
  return NextResponse.json(data, { status: 201 });
}
