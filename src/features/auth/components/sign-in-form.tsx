'use client';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { useAppForm, useFormFields } from '@/components/ui/tanstack-form';
import { authClient } from '@/lib/auth-client';
import { useRouter } from '@/i18n/navigation';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import * as z from 'zod';
import { signInSchema, type SignInValues } from '../schemas/sign-in';

interface SignInFormProps {
  demoCredentials?: {
    email: string;
    password: string;
  };
}

export function SignInForm({ demoCredentials }: SignInFormProps) {
  const t = useTranslations('Auth');
  const router = useRouter();
  const [error, setError] = useState<string>();
  const { FormTextField } = useFormFields<SignInValues>();

  const form = useAppForm({
    defaultValues: {
      email: demoCredentials?.email ?? '',
      password: demoCredentials?.password ?? ''
    } as SignInValues,
    validators: {
      onSubmit: signInSchema
    },
    onSubmit: async ({ value }) => {
      setError(undefined);
      const result = await authClient.signIn.email({
        email: value.email,
        password: value.password
      });

      if (result.error) {
        setError(t('invalidCredentials'));
        return;
      }

      router.replace('/dashboard/overview');
      router.refresh();
    }
  });

  return (
    <form.AppForm>
      <form.Form className='space-y-4'>
        {error && (
          <Alert variant='destructive'>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <FormTextField
          name='email'
          type='email'
          label={t('email')}
          autoComplete='email'
          placeholder='admin@example.com'
          required
          validators={{
            onBlur: z.string().email(t('emailError'))
          }}
        />

        <FormTextField
          name='password'
          type='password'
          label={t('password')}
          autoComplete='current-password'
          required
          validators={{
            onBlur: z.string().min(8, t('passwordError'))
          }}
        />

        <form.SubmitButton className='w-full'>{t('signIn')}</form.SubmitButton>
      </form.Form>
    </form.AppForm>
  );
}
