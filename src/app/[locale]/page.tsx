import { redirect } from '@/i18n/navigation';
import { getCurrentSession } from '@/lib/auth/session';
import { setRequestLocale } from 'next-intl/server';

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const session = await getCurrentSession();
  redirect({ href: session ? '/dashboard/overview' : '/auth/sign-in', locale });
}
