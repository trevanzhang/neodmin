import 'server-only';

interface ErrorDetails {
  name: string;
  message: string;
  stack?: string;
}

function normalizeError(error: unknown): ErrorDetails {
  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
      ...(error.stack ? { stack: error.stack } : {})
    };
  }

  return {
    name: 'UnknownError',
    message: typeof error === 'string' ? error : 'An unknown error occurred'
  };
}

export function logServerError(event: string, error: unknown): void {
  console.error(
    JSON.stringify({
      level: 'error',
      event,
      timestamp: new Date().toISOString(),
      error: normalizeError(error)
    })
  );
}
