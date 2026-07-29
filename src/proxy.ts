import { getSessionCookie } from 'better-auth/cookies';
import createMiddleware from 'next-intl/middleware';
import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { routing } from './i18n/routing';

const intlMiddleware = createMiddleware(routing);

function getLocaleAndPath(pathname: string) {
  const segments = pathname.split('/');
  const candidate = segments[1];
  const locale = routing.locales.includes(candidate as (typeof routing.locales)[number])
    ? candidate
    : routing.defaultLocale;
  const localizedPrefix = candidate === locale ? `/${locale}` : '';
  const path = localizedPrefix ? pathname.slice(localizedPrefix.length) || '/' : pathname;
  return { locale, path };
}

export function proxy(request: NextRequest) {
  const { locale, path } = getLocaleAndPath(request.nextUrl.pathname);

  if (path.startsWith('/dashboard') && !getSessionCookie(request)) {
    const localePrefix = locale === routing.defaultLocale ? '' : `/${locale}`;
    return NextResponse.redirect(new URL(`${localePrefix}/auth/sign-in`, request.url));
  }

  return intlMiddleware(request);
}

export const config = {
  matcher: ['/((?!api|trpc|_next|_vercel|.*\\..*).*)']
};
