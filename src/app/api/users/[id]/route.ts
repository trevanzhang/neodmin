// ============================================================
// Route Handler — Single User (update + delete)
// ============================================================
// See src/app/api/users/route.ts for pattern documentation.
// ============================================================

import { deleteUser, updateUser } from '@/features/users/api/service';
import { userMutationPayloadSchema } from '@/features/users/api/schemas';
import { parseJsonBody, parsePositiveId, requireDemoMutationAccess } from '@/lib/api-route';
import { NextRequest, NextResponse } from 'next/server';

type Params = { params: Promise<{ id: string }> };

export async function PUT(request: NextRequest, { params }: Params) {
  const denied = requireDemoMutationAccess();
  if (denied) return denied;

  const { id } = await params;
  const parsedId = parsePositiveId(id);
  if (!parsedId.success) return parsedId.response;

  const parsedBody = await parseJsonBody(request, userMutationPayloadSchema);
  if (!parsedBody.success) return parsedBody.response;

  const data = await updateUser(parsedId.data, parsedBody.data);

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

  const data = await deleteUser(parsedId.data);

  if (!data.success) {
    return NextResponse.json(data, { status: 404 });
  }

  return NextResponse.json(data);
}
