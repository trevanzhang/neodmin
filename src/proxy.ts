import createMiddleware from 'next-intl/middleware';
import type { NextRequest } from 'next/server';
import { routing } from './i18n/routing';

const intlMiddleware = createMiddleware(routing);

// Next.js 16: proxy.ts 替代已弃用的 middleware.ts
// next-intl 中间件：locale 协商（Accept-Language + cookie）与前缀策略
export function proxy(req: NextRequest) {
  return intlMiddleware(req);
}

export const config = {
  // 匹配除以下之外的所有路径：
  // - 以 /api, /trpc, /_next, /_vercel 开头
  // - 包含点号的（如 favicon.ico）
  matcher: ['/((?!api|trpc|_next|_vercel|.*\\..*).*)']
};
