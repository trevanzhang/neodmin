import PageContainer from '@/components/layout/page-container';
import DemoForm from '@/components/forms/demo-form';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { Metadata } from 'next';

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Forms' });
  return { title: t('basicMeta') };
}

type PageProps = { params: Promise<{ locale: string }> };

export default async function Page({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('Forms');
  return (
    <PageContainer pageTitle={t('basicTitle')} pageDescription={t('basicDesc')}>
      <DemoForm />
    </PageContainer>
  );
}
