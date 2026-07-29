'use client';

import { usePathname } from '@/i18n/navigation';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';

type BreadcrumbItem = {
  title: string;
  link: string;
  /** i18n key under the Nav namespace, e.g. 'dashboard' */
  i18nKey?: string;
};

// 自定义路径 → 面包屑映射（title 为 Nav namespace 下的 i18n key）
const routeMapping: Record<string, BreadcrumbItem[]> = {
  '/dashboard': [{ title: 'Dashboard', i18nKey: 'dashboard', link: '/dashboard' }],
  '/dashboard/product': [
    { title: 'Dashboard', i18nKey: 'dashboard', link: '/dashboard' },
    { title: 'Product', i18nKey: 'product', link: '/dashboard/product' }
  ]
  // Add more custom mappings as needed
};

export function useBreadcrumbs() {
  const pathname = usePathname();
  const t = useTranslations('Nav');

  const breadcrumbs = useMemo(() => {
    // Check if we have a custom mapping for this exact path
    if (routeMapping[pathname]) {
      return routeMapping[pathname].map((item) => ({
        title: item.i18nKey ? t(item.i18nKey) : item.title,
        link: item.link
      }));
    }

    // If no exact match, fall back to generating breadcrumbs from the path
    const segments = pathname.split('/').filter(Boolean);
    return segments.map((segment, index) => {
      const path = `/${segments.slice(0, index + 1).join('/')}`;
      return {
        title: segment.charAt(0).toUpperCase() + segment.slice(1),
        link: path
      };
    });
  }, [pathname, t]);

  return breadcrumbs;
}
