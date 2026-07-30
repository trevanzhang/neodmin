import { defineRouting } from 'next-intl/routing';
import { SUPPORTED_LOCALES, templateConfig } from '@/config/template-config';

export const routing = defineRouting({
  locales: SUPPORTED_LOCALES,
  defaultLocale: templateConfig.defaultLocale,
  localePrefix: 'as-needed'
});
