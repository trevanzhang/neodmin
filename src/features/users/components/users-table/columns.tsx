'use client';
import { Badge } from '@/components/ui/badge';
import { DataTableColumnHeader } from '@/components/ui/table/data-table-column-header';
import type { User } from '../../api/types';
import { Column, ColumnDef } from '@tanstack/react-table';
import { Icons } from '@/components/icons';
import { CellAction } from './cell-action';
import { useTranslations } from 'next-intl';

// columns 改为 hook 以注入 useTranslations（label 本地化）
export function useUserColumns(): ColumnDef<User>[] {
  const t = useTranslations('Users');
  return [
    {
      id: 'name',
      accessorFn: (row) => `${row.first_name} ${row.last_name}`,
      header: ({ column }: { column: Column<User, unknown> }) => (
        <DataTableColumnHeader column={column} title={t('colName')} />
      ),
      cell: ({ row }) => (
        <div className='flex flex-col'>
          <span className='font-medium'>
            {row.original.first_name} {row.original.last_name}
          </span>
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
      accessorKey: 'phone',
      header: t('colPhone')
    },
    {
      id: 'role',
      accessorKey: 'role',
      enableSorting: false,
      header: ({ column }: { column: Column<User, unknown> }) => (
        <DataTableColumnHeader column={column} title={t('colRole')} />
      ),
      cell: ({ cell }) => {
        return (
          <Badge variant='outline' className='capitalize'>
            {cell.getValue<User['role']>()}
          </Badge>
        );
      },
      enableColumnFilter: true,
      meta: {
        label: t('colRole'),
        variant: 'multiSelect' as const,
        options: [
          { value: 'Developer', label: t('roles.Developer') },
          { value: 'Designer', label: t('roles.Designer') },
          { value: 'Manager', label: t('roles.Manager') },
          { value: 'QA', label: t('roles.QA') },
          { value: 'DevOps', label: t('roles.DevOps') },
          { value: 'Product Owner', label: t('roles.Product Owner') }
        ]
      }
    },
    {
      accessorKey: 'status',
      header: t('colStatus'),
      cell: ({ cell }) => {
        const status = cell.getValue<User['status']>();
        const variant =
          status === 'Active' ? 'default' : status === 'Inactive' ? 'secondary' : 'outline';
        return <Badge variant={variant}>{status}</Badge>;
      }
    },
    {
      id: 'actions',
      cell: ({ row }) => <CellAction data={row.original} />
    }
  ];
}
