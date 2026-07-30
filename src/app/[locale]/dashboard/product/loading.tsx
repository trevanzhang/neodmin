import PageContainer from '@/components/layout/page-container';
import { DataTableSkeleton } from '@/components/ui/table/data-table-skeleton';

export default function ProductLoading() {
  return (
    <PageContainer>
      <DataTableSkeleton columnCount={6} filterCount={2} rowCount={8} />
    </PageContainer>
  );
}
