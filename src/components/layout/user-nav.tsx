'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { SidebarMenuButton } from '@/components/ui/sidebar';
import { Icons } from '@/components/icons';
import { authClient } from '@/lib/auth-client';
import { useRouter } from '@/i18n/navigation';
import { useTranslations } from 'next-intl';

interface UserNavProps {
  user: {
    name: string;
    email: string;
    image?: string | null;
  };
}

export function UserNav({ user }: UserNavProps) {
  const t = useTranslations();
  const router = useRouter();

  const initials = user.name
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const signOut = async () => {
    await authClient.signOut();
    router.replace('/auth/sign-in');
    router.refresh();
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <SidebarMenuButton
            size='lg'
            className='data-popup-open:bg-sidebar-accent data-popup-open:text-sidebar-accent-foreground'
          />
        }
      >
        <Avatar className='size-8 rounded-lg'>
          {user.image && <AvatarImage src={user.image} alt={user.name} />}
          <AvatarFallback className='rounded-lg'>{initials}</AvatarFallback>
        </Avatar>
        <div className='grid flex-1 text-left text-sm leading-tight'>
          <span className='truncate font-medium'>{user.name}</span>
          <span className='text-muted-foreground truncate text-xs'>{user.email}</span>
        </div>
        <Icons.chevronsUpDown className='ml-auto size-4' />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className='w-(--anchor-width) min-w-56 rounded-lg'
        side='bottom'
        align='end'
        sideOffset={4}
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel className='font-normal'>
            <div className='flex flex-col gap-1'>
              <span className='font-medium'>{user.name}</span>
              <span className='text-muted-foreground text-xs'>{user.email}</span>
            </div>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={() => router.push('/dashboard/profile')}>
            <Icons.user className='mr-2 size-4' />
            {t('Nav.profile')}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => router.push('/dashboard/notifications')}>
            <Icons.notification className='mr-2 size-4' />
            {t('Nav.notifications')}
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={signOut}>
          <Icons.logout className='mr-2 size-4' />
          {t('Auth.signOut')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
