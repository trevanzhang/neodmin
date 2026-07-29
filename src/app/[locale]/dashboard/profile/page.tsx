import PageContainer from '@/components/layout/page-container';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getCurrentSession } from '@/lib/auth/session';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { Metadata } from 'next';

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Profile' });
  return { title: t('metadataTitle') };
}

export default async function ProfilePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('Profile');
  const session = await getCurrentSession();

  if (!session) return null;

  const initials = session.user.name
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <PageContainer pageTitle={t('pageTitle')} pageDescription={t('pageDescription')}>
      <Card className='max-w-2xl'>
        <CardHeader>
          <CardTitle>{t('accountDetails')}</CardTitle>
        </CardHeader>
        <CardContent className='flex items-center gap-4'>
          <Avatar className='size-14'>
            {session.user.image && <AvatarImage src={session.user.image} alt={session.user.name} />}
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <div className='min-w-0 space-y-1'>
            <div className='flex items-center gap-2'>
              <p className='truncate font-medium'>{session.user.name}</p>
              <Badge variant='outline'>{session.user.role ?? 'user'}</Badge>
            </div>
            <p className='text-muted-foreground truncate text-sm'>{session.user.email}</p>
          </div>
        </CardContent>
      </Card>
    </PageContainer>
  );
}
