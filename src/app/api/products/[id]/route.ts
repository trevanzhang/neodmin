// ============================================================
// Route Handler — Single Product (get + update)
// ============================================================
// See src/app/api/products/route.ts for pattern documentation.
// ============================================================

import { deleteProduct, getProductById, updateProduct } from '@/features/products/api/service';
import { productMutationPayloadSchema } from '@/features/products/api/schemas';
import { parseJsonBody, parsePositiveId, requireDemoMutationAccess } from '@/lib/api-route';
import { NextRequest, NextResponse } from 'next/server';

type Params = { params: Promise<{ id: string }> };

export async function GET(request: NextRequest, { params }: Params) {
  const { id } = await params;
  const parsedId = parsePositiveId(id);
  if (!parsedId.success) return parsedId.response;

  const data = await getProductById(parsedId.data);

  if (!data.success) {
    return NextResponse.json(data, { status: 404 });
  }

  return NextResponse.json(data);
}

export async function PUT(request: NextRequest, { params }: Params) {
  const denied = requireDemoMutationAccess();
  if (denied) return denied;

  const { id } = await params;
  const parsedId = parsePositiveId(id);
  if (!parsedId.success) return parsedId.response;

  const parsedBody = await parseJsonBody(request, productMutationPayloadSchema);
  if (!parsedBody.success) return parsedBody.response;

  const data = await updateProduct(parsedId.data, parsedBody.data);

  if (!data.success) {
    return NextResponse.json(data, { status: 404 });
  }

  return NextResponse.json(data);
}

export async function DELETE(request: NextRequest, { params }: Params) {
  const denied = requireDemoMutationAccess();
  if (denied) return denied;

  const { id } = await params;
  const parsedId = parsePositiveId(id);
  if (!parsedId.success) return parsedId.response;

  const data = await deleteProduct(parsedId.data);

  if (!data.success) {
    return NextResponse.json(data, { status: 404 });
  }

  return NextResponse.json(data);
}
