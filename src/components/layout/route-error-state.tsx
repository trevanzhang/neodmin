'use client';

import { Icons } from '@/components/icons';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { useTranslations } from 'next-intl';
import { useEffect, useTransition } from 'react';

interface RouteErrorStateProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export function RouteErrorState({ error, reset }: RouteErrorStateProps) {
  const t = useTranslations('Errors');
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className='flex min-h-[20rem] items-center justify-center p-4'>
      <Alert variant='destructive' className='max-w-xl'>
        <Icons.alertCircle className='h-4 w-4' />
        <AlertTitle>{t('title')}</AlertTitle>
        <AlertDescription className='space-y-4'>
          <p>{t('description')}</p>
          {error.digest ? (
            <p className='text-xs opacity-70'>{t('reference', { id: error.digest })}</p>
          ) : null}
          <Button
            type='button'
            variant='outline'
            disabled={isPending}
            onClick={() => startTransition(reset)}
          >
            {t('retry')}
          </Button>
        </AlertDescription>
      </Alert>
    </div>
  );
}
