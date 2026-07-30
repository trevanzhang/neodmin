import { createProduct, getProducts } from '@/features/products/api/service';
import {
  productFiltersSchema,
  productMutationPayloadSchema
} from '@/features/products/api/schemas';
import { apiErrorResponse, parseJsonBody, parseSearchParams } from '@/lib/api-route';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const parsed = parseSearchParams(request.nextUrl.searchParams, productFiltersSchema);
  if (!parsed.success) return parsed.response;

  try {
    return NextResponse.json(await getProducts(parsed.data));
  } catch (error) {
    return apiErrorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  const parsed = await parseJsonBody(request, productMutationPayloadSchema);
  if (!parsed.success) return parsed.response;

  try {
    return NextResponse.json(await createProduct(parsed.data), { status: 201 });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
