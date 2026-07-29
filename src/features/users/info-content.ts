import type { InfobarContent } from '@/components/ui/infobar';

export const usersInfoContent: InfobarContent = {
  title: 'Authentication Users',
  sections: [
    {
      title: 'Canonical user source',
      description:
        'This table lists Better Auth accounts, not demo business records. Creating, updating, banning, and deleting a row changes the account that can sign in.',
      links: [
        {
          title: 'Better Auth Admin plugin',
          url: 'https://better-auth.com/docs/plugins/admin'
        }
      ]
    },
    {
      title: 'Authorization boundary',
      description:
        'The navigation hides this page from regular users for convenience. The page, Route Handlers, and Better Auth Admin API independently require an authenticated administrator.',
      links: []
    },
    {
      title: 'Data flow',
      description:
        'Server Components prefetch through the server-only user service. Browser queries call Route Handlers, which validate input and delegate to the same service. React Query owns cache invalidation after mutations.',
      links: []
    },
    {
      title: 'Account status',
      description:
        'Banning an account prevents future sign-in and revokes its active sessions. Deletion is a permanent hard delete and cannot be applied to the current administrator.',
      links: []
    }
  ]
};
