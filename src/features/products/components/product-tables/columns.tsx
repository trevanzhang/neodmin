'use client';
import { Badge } from '@/components/ui/badge';
import { DataTableColumnHeader } from '@/components/ui/table/data-table-column-header';
import { PRODUCT_CATEGORIES, type Product } from '../../api/types';
import { Column, ColumnDef } from '@tanstack/react-table';
import { Icons } from '@/components/icons';
import Image from 'next/image';
import { CellAction } from './cell-action';
import { useTranslations } from 'next-intl';

// columns 改为 hook 以注入 useTranslations（label 本地化）
export function useProductColumns(): ColumnDef<Product>[] {
  const t = useTranslations('Products');
  return [
    {
      accessorKey: 'photo_url',
      header: t('colImage'),
      cell: ({ row }) => {
        return (
          <div className='relative aspect-square'>
            <Image
              src={row.getValue('photo_url')}
              alt={row.getValue('name')}
              fill
              sizes='80px'
              className='rounded-lg'
            />
          </div>
        );
      }
    },
    {
      id: 'name',
      accessorKey: 'name',
      header: ({ column }: { column: Column<Product, unknown> }) => (
        <DataTableColumnHeader column={column} title={t('colName')} />
      ),
      cell: ({ cell }) => <div>{cell.getValue<Product['name']>()}</div>,
      meta: {
        label: t('colName'),
        placeholder: t('search'),
        variant: 'text',
        icon: Icons.text
      },
      enableColumnFilter: true
    },
    {
      id: 'category',
      accessorKey: 'category',
      enableSorting: false,
      header: ({ column }: { column: Column<Product, unknown> }) => (
        <DataTableColumnHeader column={column} title={t('colCategory')} />
      ),
      cell: ({ cell }) => {
        const category = cell.getValue<Product['category']>();

        return (
          <Badge variant='outline' className='capitalize'>
            <Icons.product />
            {category}
          </Badge>
        );
      },
      enableColumnFilter: true,
      meta: {
        label: t('colCategory'),
        variant: 'multiSelect',
        options: PRODUCT_CATEGORIES.map((category) => ({
          value: category,
          label: t(`categories.${category}`)
        }))
      }
    },
    {
      accessorKey: 'price',
      header: t('colPrice')
    },
    {
      accessorKey: 'description',
      header: t('colDescription')
    },

    {
      id: 'actions',
      cell: ({ row }) => <CellAction data={row.original} />
    }
  ];
}
