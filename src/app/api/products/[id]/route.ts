import { deleteProduct, getProductById, updateProduct } from '@/features/products/api/service';
import { productMutationPayloadSchema } from '@/features/products/api/schemas';
import { apiErrorResponse, parseJsonBody, parsePositiveId } from '@/lib/api-route';
import { NextRequest, NextResponse } from 'next/server';

interface Params {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, { params }: Params) {
  const { id } = await params;
  const parsedId = parsePositiveId(id);
  if (!parsedId.success) return parsedId.response;

  try {
    const data = await getProductById(parsedId.data);
    return NextResponse.json(data, { status: data.success ? 200 : 404 });
  } catch (error) {
    return apiErrorResponse(error);
  }
}

export async function PUT(request: NextRequest, { params }: Params) {
  const { id } = await params;
  const parsedId = parsePositiveId(id);
  if (!parsedId.success) return parsedId.response;

  const parsedBody = await parseJsonBody(request, productMutationPayloadSchema);
  if (!parsedBody.success) return parsedBody.response;

  try {
    const data = await updateProduct(parsedId.data, parsedBody.data);
    return NextResponse.json(data, { status: data.success ? 200 : 404 });
  } catch (error) {
    return apiErrorResponse(error);
  }
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  const { id } = await params;
  const parsedId = parsePositiveId(id);
  if (!parsedId.success) return parsedId.response;

  try {
    const data = await deleteProduct(parsedId.data);
    return NextResponse.json(data, { status: data.success ? 200 : 404 });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
