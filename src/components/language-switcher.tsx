'use client';

import { useLocale, useTranslations } from 'next-intl';
import { usePathname, useRouter } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';

type Locale = (typeof routing.locales)[number];

export function LanguageSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const t = useTranslations('LocaleSwitcher');

  // 切换语言：保持当前路径，仅替换 locale 段
  const onSwitch = (newLocale: Locale) => {
    router.replace(pathname, { locale: newLocale });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant='ghost' size='sm' className='gap-2' />}>
        <Icons.language className='h-4 w-4' />
        <span className='hidden sm:inline'>{t(locale)}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end'>
        {routing.locales.map((l) => (
          <DropdownMenuItem
            key={l}
            onClick={() => onSwitch(l)}
            className={cn(locale === l && 'bg-accent')}
          >
            {t(l)}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
