import { NavGroup } from '@/types';

/**
 * Navigation configuration with RBAC support
 *
 * This configuration is used for both the sidebar navigation and Cmd+K bar.
 * Items are organized into groups, each rendered with a SidebarGroupLabel.
 *
 * i18n: each item/group has an optional `i18nKey` pointing to a message key
 * (e.g. 'nav.dashboard'). Renderers translate via `t(item.i18nKey)`, falling
 * back to `title` when no key is present.
 *
 * RBAC Access Control:
 * Navigation visibility uses role metadata for UX. Server pages and APIs still
 * enforce authorization independently.
 */
export const navGroups: NavGroup[] = [
  {
    label: 'Overview',
    i18nKey: 'Nav.overview',
    items: [
      {
        title: 'Dashboard',
        i18nKey: 'Nav.dashboard',
        url: '/dashboard/overview',
        icon: 'dashboard',
        isActive: false,
        shortcut: ['d', 'd'],
        items: []
      },
      {
        title: 'Product',
        i18nKey: 'Nav.product',
        url: '/dashboard/product',
        icon: 'product',
        shortcut: ['p', 'p'],
        isActive: false,
        items: []
      },
      {
        title: 'Users',
        i18nKey: 'Nav.users',
        url: '/dashboard/users',
        icon: 'teams',
        shortcut: ['u', 'u'],
        isActive: false,
        items: [],
        access: { roles: ['admin'] }
      },
      {
        title: 'Kanban',
        i18nKey: 'Nav.kanban',
        url: '/dashboard/kanban',
        icon: 'kanban',
        shortcut: ['k', 'k'],
        isActive: false,
        items: []
      },
      {
        title: 'Chat',
        i18nKey: 'Nav.chat',
        url: '/dashboard/chat',
        icon: 'chat',
        shortcut: ['c', 'c'],
        isActive: false,
        items: []
      }
    ]
  },
  {
    label: 'Elements',
    i18nKey: 'Nav.elements',
    items: [
      {
        title: 'Forms',
        i18nKey: 'Nav.forms',
        url: '#',
        icon: 'forms',
        isActive: true,
        items: [
          {
            title: 'Basic Form',
            i18nKey: 'Nav.basicForm',
            url: '/dashboard/forms/basic',
            icon: 'forms',
            shortcut: ['f', 'f']
          },
          {
            title: 'Multi-Step Form',
            i18nKey: 'Nav.multiStepForm',
            url: '/dashboard/forms/multi-step',
            icon: 'forms'
          },
          {
            title: 'Sheet & Dialog',
            i18nKey: 'Nav.sheetDialog',
            url: '/dashboard/forms/sheet-form',
            icon: 'forms'
          },
          {
            title: 'Advanced Patterns',
            i18nKey: 'Nav.advancedPatterns',
            url: '/dashboard/forms/advanced',
            icon: 'forms'
          }
        ]
      },
      {
        title: 'React Query',
        i18nKey: 'Nav.reactQuery',
        url: '/dashboard/react-query',
        icon: 'code',
        isActive: false,
        items: []
      },
      {
        title: 'Icons',
        i18nKey: 'Nav.icons',
        url: '/dashboard/elements/icons',
        icon: 'palette',
        isActive: false,
        items: []
      }
    ]
  },
  {
    label: '',
    items: [
      {
        title: 'Account',
        i18nKey: 'Nav.account',
        url: '#',
        icon: 'account',
        isActive: true,
        items: [
          {
            title: 'Profile',
            i18nKey: 'Nav.profile',
            url: '/dashboard/profile',
            icon: 'profile',
            shortcut: ['a', 'p']
          },
          {
            title: 'Notifications',
            i18nKey: 'Nav.notifications',
            url: '/dashboard/notifications',
            icon: 'notification',
            shortcut: ['n', 'n']
          }
        ]
      }
    ]
  }
];
