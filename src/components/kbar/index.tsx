'use client';
import { navGroups } from '@/config/nav-config';
import { KBarAnimator, KBarPortal, KBarPositioner, KBarProvider, KBarSearch } from 'kbar';
import { useRouter } from '@/i18n/navigation';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import RenderResults from './render-result';
import useThemeSwitching from './use-theme-switching';
import { useFilteredNavGroups } from '@/hooks/use-nav';

interface KBarProps {
  children: React.ReactNode;
  role?: string | null;
}

export default function KBar({ children, role }: KBarProps) {
  const router = useRouter();
  const t = useTranslations();
  const filteredGroups = useFilteredNavGroups(navGroups, role);

  // These action are for the navigation
  const actions = useMemo(() => {
    // 翻译 nav 标签：优先用 i18nKey，否则回退 title
    const navLabel = (item: { title: string; i18nKey?: string }) =>
      item.i18nKey ? t(item.i18nKey) : item.title;
    // Define navigateTo inside the useMemo callback to avoid dependency array issues
    const navigateTo = (url: string) => {
      router.push(url);
    };

    const allItems = filteredGroups.flatMap((group) => group.items);

    return allItems.flatMap((navItem) => {
      const navItemLabel = navLabel(navItem);
      // Only include base action if the navItem has a real URL and is not just a container
      const baseAction =
        navItem.url !== '#'
          ? {
              id: `${navItem.title.toLowerCase()}Action`,
              name: navItemLabel,
              shortcut: navItem.shortcut,
              keywords: navItemLabel.toLowerCase(),
              section: t('Common.navigation'),
              subtitle: t('Common.goTo', { name: navItemLabel }),
              perform: () => navigateTo(navItem.url)
            }
          : null;

      // Map child items into actions
      const childActions =
        navItem.items?.map((childItem) => {
          const childLabel = navLabel(childItem);
          return {
            id: `${childItem.title.toLowerCase()}Action`,
            name: childLabel,
            shortcut: childItem.shortcut,
            keywords: childLabel.toLowerCase(),
            section: navItemLabel,
            subtitle: t('Common.goTo', { name: childLabel }),
            perform: () => navigateTo(childItem.url)
          };
        }) ?? [];

      // Return only valid actions (ignoring null base actions for containers)
      return baseAction ? [baseAction, ...childActions] : childActions;
    });
  }, [router, t, filteredGroups]);

  return (
    <KBarProvider actions={actions}>
      <KBarComponent>{children}</KBarComponent>
    </KBarProvider>
  );
}
const KBarComponent = ({ children }: { children: React.ReactNode }) => {
  useThemeSwitching();

  return (
    <>
      <KBarPortal>
        <KBarPositioner className='bg-background/80 fixed inset-0 z-99999 p-0! backdrop-blur-sm'>
          <KBarAnimator className='bg-card text-card-foreground relative mt-64! w-full max-w-[600px] -translate-y-12! overflow-hidden rounded-lg border shadow-lg'>
            <div className='bg-card border-border sticky top-0 z-10 border-b'>
              <KBarSearch className='bg-card w-full border-none px-6 py-4 text-lg outline-hidden focus:ring-0 focus:ring-offset-0 focus:outline-hidden' />
            </div>
            <div className='max-h-[400px]'>
              <RenderResults />
            </div>
          </KBarAnimator>
        </KBarPositioner>
      </KBarPortal>
      {children}
    </>
  );
};
