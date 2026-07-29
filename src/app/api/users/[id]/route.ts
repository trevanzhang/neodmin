import { deleteUser, updateUser } from '@/features/users/api/service';
import { updateUserPayloadSchema } from '@/features/users/api/schemas';
import { apiErrorResponse, parseJsonBody, parseResourceId } from '@/lib/api-route';
import { NextRequest, NextResponse } from 'next/server';

interface Params {
  params: Promise<{ id: string }>;
}

export async function PUT(request: NextRequest, { params }: Params) {
  const { id } = await params;
  const parsedId = parseResourceId(id);
  if (!parsedId.success) return parsedId.response;

  const parsedBody = await parseJsonBody(request, updateUserPayloadSchema);
  if (!parsedBody.success) return parsedBody.response;

  try {
    return NextResponse.json(await updateUser(parsedId.data, parsedBody.data));
  } catch (error) {
    return apiErrorResponse(error);
  }
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  const { id } = await params;
  const parsedId = parseResourceId(id);
  if (!parsedId.success) return parsedId.response;

  try {
    return NextResponse.json(await deleteUser(parsedId.data));
  } catch (error) {
    return apiErrorResponse(error);
  }
}
