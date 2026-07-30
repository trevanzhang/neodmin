import { Card, CardContent, CardDescription, CardHeader } from '@/components/ui/card';
import { SignInForm } from '@/features/auth/components/sign-in-form';
import { getCurrentSession } from '@/lib/auth/session';
import { redirect } from '@/i18n/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { Metadata } from 'next';

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Auth' });
  return { title: t('metadataTitle') };
}

export default async function SignInPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  const session = await getCurrentSession();
  if (session) {
    redirect({ href: '/dashboard/overview', locale });
  }

  const t = await getTranslations('Auth');
  const demoCredentials =
    process.env.NODE_ENV === 'production'
      ? undefined
      : { email: 'admin@example.com', password: 'ChangeMe123!' };

  return (
    <main className='bg-muted/30 flex min-h-screen items-center justify-center px-4 py-12'>
      <Card className='w-full max-w-md'>
        <CardHeader>
          <h1 className='text-2xl leading-none font-semibold'>{t('title')}</h1>
          <CardDescription>{t('description')}</CardDescription>
        </CardHeader>
        <CardContent className='space-y-4'>
          <SignInForm demoCredentials={demoCredentials} />
          {demoCredentials && (
            <p className='text-muted-foreground text-center text-xs'>
              {t('demoHint', demoCredentials)}
            </p>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
