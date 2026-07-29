// ============================================================
// Route Handler — Users (list + create)
// ============================================================
// Used with Pattern 2 (Route Handlers + ORM) or Pattern 3 (BFF).
//
// Fullstack (ORM): Replace fakeUsers calls with your ORM
//   const users = await db.query.users.findMany({ ... })
//
// BFF (proxy): Replace with fetch to your external backend
//   const res = await fetch(`${BACKEND_URL}/users?${searchParams}`, {
//     headers: { Authorization: `Bearer ${token}` }
//   })
//   return NextResponse.json(await res.json())
//
// Current: Mock (in-memory fake data for demo/prototyping)
// ============================================================

import { createUser, getUsers } from '@/features/users/api/service';
import { userFiltersSchema, userMutationPayloadSchema } from '@/features/users/api/schemas';
import { parseJsonBody, parseSearchParams, requireDemoMutationAccess } from '@/lib/api-route';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const parsed = parseSearchParams(request.nextUrl.searchParams, userFiltersSchema);
  if (!parsed.success) return parsed.response;

  const data = await getUsers(parsed.data);
  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  const denied = requireDemoMutationAccess();
  if (denied) return denied;

  const parsed = await parseJsonBody(request, userMutationPayloadSchema);
  if (!parsed.success) return parsed.response;

  const data = await createUser(parsed.data);
  return NextResponse.json(data, { status: 201 });
}
