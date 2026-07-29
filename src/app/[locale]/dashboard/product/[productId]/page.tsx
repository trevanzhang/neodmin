import { HydrationBoundary, dehydrate } from '@tanstack/react-query';
import { getQueryClient } from '@/lib/query-client';
import { productByIdServerOptions } from '@/features/products/api/server-queries';
import PageContainer from '@/components/layout/page-container';
import ProductViewPage from '@/features/products/components/product-view-page';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import FormCardSkeleton from '@/components/form-card-skeleton';
import { notFound } from 'next/navigation';

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string; productId: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Products' });
  return { title: t('viewMetadata') };
}

type PageProps = { params: Promise<{ locale: string; productId: string }> };

export default async function Page(props: PageProps) {
  const params = await props.params;
  const { locale } = params;
  setRequestLocale(locale);
  const queryClient = getQueryClient();

  if (params.productId !== 'new') {
    const productId = Number(params.productId);
    if (!Number.isInteger(productId) || productId <= 0) notFound();
    void queryClient.prefetchQuery(productByIdServerOptions(productId));
  }

  return (
    <PageContainer>
      <div className='flex-1 space-y-4'>
        <HydrationBoundary state={dehydrate(queryClient)}>
          <Suspense fallback={<FormCardSkeleton />}>
            <ProductViewPage productId={params.productId} />
          </Suspense>
        </HydrationBoundary>
      </div>
    </PageContainer>
  );
}
