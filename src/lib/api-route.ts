import 'server-only';

import { APIError } from 'better-auth/api';
import { NextResponse } from 'next/server';
import type { ZodType } from 'zod';

interface ValidationIssue {
  path: PropertyKey[];
  message: string;
}

type ParsedRequest<T> = { success: true; data: T } | { success: false; response: NextResponse };

function validationResponse(issues: ValidationIssue[]) {
  return NextResponse.json(
    {
      success: false,
      message: 'Invalid request',
      issues: issues.map(({ path, message }) => ({
        path: path.map(String).join('.'),
        message
      }))
    },
    { status: 400 }
  );
}

export function parseSearchParams<T>(
  searchParams: URLSearchParams,
  schema: ZodType<T>
): ParsedRequest<T> {
  const result = schema.safeParse(Object.fromEntries(searchParams));
  return result.success
    ? result
    : { success: false, response: validationResponse(result.error.issues) };
}

export async function parseJsonBody<T>(
  request: Request,
  schema: ZodType<T>
): Promise<ParsedRequest<T>> {
  const contentType = request.headers.get('content-type');
  if (!contentType?.toLowerCase().includes('application/json')) {
    return {
      success: false,
      response: NextResponse.json(
        { success: false, message: 'Content-Type must be application/json' },
        { status: 415 }
      )
    };
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return {
      success: false,
      response: NextResponse.json(
        { success: false, message: 'Request body must contain valid JSON' },
        { status: 400 }
      )
    };
  }

  const result = schema.safeParse(body);
  return result.success
    ? result
    : { success: false, response: validationResponse(result.error.issues) };
}

export function parsePositiveId(value: string): ParsedRequest<number> {
  const id = Number(value);
  return Number.isInteger(id) && id > 0
    ? { success: true, data: id }
    : {
        success: false,
        response: NextResponse.json(
          { success: false, message: 'Resource id must be a positive integer' },
          { status: 400 }
        )
      };
}

export function parseResourceId(value: string): ParsedRequest<string> {
  const id = value.trim();
  return id.length > 0 && id.length <= 128
    ? { success: true, data: id }
    : {
        success: false,
        response: NextResponse.json(
          { success: false, message: 'Resource id is invalid' },
          { status: 400 }
        )
      };
}

export function apiErrorResponse(error: unknown): NextResponse {
  if (error instanceof APIError) {
    return NextResponse.json(
      {
        success: false,
        message: error.message,
        code: error.body?.code
      },
      { status: error.statusCode }
    );
  }

  if (error instanceof Error) {
    const knownErrors = {
      UNAUTHENTICATED: { status: 401, message: 'Authentication is required' },
      FORBIDDEN: { status: 403, message: 'You do not have permission to perform this action' },
      SELF_DELETE: { status: 400, message: 'You cannot delete your own account' },
      SELF_LOCKOUT: {
        status: 400,
        message: 'You cannot ban yourself or remove your own admin role'
      }
    } as const;
    const known = knownErrors[error.message as keyof typeof knownErrors];
    if (known) {
      return NextResponse.json(
        { success: false, message: known.message },
        { status: known.status }
      );
    }
  }

  return NextResponse.json(
    { success: false, message: 'An unexpected server error occurred' },
    { status: 500 }
  );
}

export function requireDemoMutationAccess(): NextResponse | null {
  if (process.env.NODE_ENV !== 'production' || process.env.ALLOW_DEMO_MUTATIONS === 'true') {
    return null;
  }

  return NextResponse.json(
    {
      success: false,
      message:
        'Demo mutations are disabled in production. Replace this guard with application authorization.'
    },
    { status: 403 }
  );
}
