'use client';

import { Icons } from '@/components/icons';
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { appConfig } from '@/config/app-config';
import { Link } from '@/i18n/navigation';
import { useTranslations } from 'next-intl';

export function AppBrand() {
  const t = useTranslations('App');

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton
          size='lg'
          tooltip={appConfig.name}
          className='h-10'
          render={
            <Link
              href={appConfig.dashboardHome}
              aria-label={t('goToDashboard', { name: appConfig.name })}
            />
          }
        >
          <span className='bg-sidebar-primary text-sidebar-primary-foreground flex size-8 shrink-0 items-center justify-center rounded-lg shadow-xs'>
            <Icons.logo className='size-5' aria-hidden='true' />
          </span>
          <span className='grid min-w-0 flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden'>
            <span className='truncate text-sm font-semibold tracking-tight'>{appConfig.name}</span>
            <span className='text-sidebar-foreground/60 truncate text-xs'>{t('tagline')}</span>
          </span>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
