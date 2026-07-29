import { createUser, getUsers } from '@/features/users/api/service';
import { createUserPayloadSchema, userFiltersSchema } from '@/features/users/api/schemas';
import { apiErrorResponse, parseJsonBody, parseSearchParams } from '@/lib/api-route';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const parsed = parseSearchParams(request.nextUrl.searchParams, userFiltersSchema);
  if (!parsed.success) return parsed.response;

  try {
    return NextResponse.json(await getUsers(parsed.data));
  } catch (error) {
    return apiErrorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  const parsed = await parseJsonBody(request, createUserPayloadSchema);
  if (!parsed.success) return parsed.response;

  try {
    return NextResponse.json(await createUser(parsed.data), { status: 201 });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
