'use client';

import { Badge } from '@/components/ui/badge';
import { DataTableColumnHeader } from '@/components/ui/table/data-table-column-header';
import { formatDate } from '@/lib/format';
import type { User } from '../../api/types';
import type { Column, ColumnDef } from '@tanstack/react-table';
import { Icons } from '@/components/icons';
import { CellAction } from './cell-action';
import { useTranslations } from 'next-intl';

export function useUserColumns(): ColumnDef<User>[] {
  const t = useTranslations('Users');

  return [
    {
      id: 'name',
      accessorKey: 'name',
      header: ({ column }: { column: Column<User, unknown> }) => (
        <DataTableColumnHeader column={column} title={t('colName')} />
      ),
      cell: ({ row }) => (
        <div className='flex flex-col'>
          <span className='font-medium'>{row.original.name}</span>
          <span className='text-muted-foreground text-xs'>{row.original.email}</span>
        </div>
      ),
      meta: {
        label: t('colName'),
        placeholder: t('search'),
        variant: 'text' as const,
        icon: Icons.text
      },
      enableColumnFilter: true
    },
    {
      id: 'role',
      accessorKey: 'role',
      header: ({ column }: { column: Column<User, unknown> }) => (
        <DataTableColumnHeader column={column} title={t('colRole')} />
      ),
      cell: ({ cell }) => (
        <Badge variant='outline'>{t(`roles.${cell.getValue<User['role']>()}`)}</Badge>
      ),
      enableColumnFilter: true,
      meta: {
        label: t('colRole'),
        variant: 'multiSelect' as const,
        options: [
          { value: 'admin', label: t('roles.admin') },
          { value: 'user', label: t('roles.user') }
        ]
      }
    },
    {
      accessorKey: 'status',
      enableSorting: false,
      header: t('colStatus'),
      cell: ({ cell }) => {
        const status = cell.getValue<User['status']>();
        return (
          <Badge variant={status === 'active' ? 'default' : 'destructive'}>
            {t(`statuses.${status}`)}
          </Badge>
        );
      }
    },
    {
      id: 'created_at',
      accessorKey: 'created_at',
      header: ({ column }: { column: Column<User, unknown> }) => (
        <DataTableColumnHeader column={column} title={t('colCreatedAt')} />
      ),
      cell: ({ cell }) => formatDate(cell.getValue<string>(), { month: 'short' })
    },
    {
      id: 'actions',
      cell: ({ row }) => <CellAction data={row.original} />
    }
  ];
}
