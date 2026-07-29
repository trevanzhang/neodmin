import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  // 支持的语言
  locales: ['en', 'zh'],
  // 默认语言：中文
  defaultLocale: 'zh',
  // as-needed: 默认语言不带前缀 (/ = 中文)，非默认语言带前缀 (/en = 英文)
  localePrefix: 'as-needed'
});
