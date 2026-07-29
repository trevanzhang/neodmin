'use client';

import { useEffect, useState } from 'react';
import { useAppForm, useFormFields } from '@/components/ui/tanstack-form';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle
} from '@/components/ui/sheet';
import { Icons } from '@/components/icons';
import { useMutation } from '@tanstack/react-query';
import { createUserMutation, updateUserMutation } from '../api/mutations';
import type { User } from '../api/types';
import { toast } from 'sonner';
import * as z from 'zod';
import { createUserFormSchema, userFormSchema, type UserFormValues } from '../schemas/user';
import { useTranslations } from 'next-intl';

interface UserFormSheetProps {
  user?: User;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function UserFormSheet({ user, open, onOpenChange }: UserFormSheetProps) {
  const isEdit = !!user;
  const t = useTranslations('Users');
  const createMutation = useMutation(createUserMutation);
  const updateMutation = useMutation(updateUserMutation);

  const roleOptions = [
    { value: 'user', label: t('roles.user') },
    { value: 'admin', label: t('roles.admin') }
  ];

  const statusOptions = [
    { value: 'active', label: t('statuses.active') },
    { value: 'banned', label: t('statuses.banned') }
  ];

  const form = useAppForm({
    defaultValues: {
      name: user?.name ?? '',
      email: user?.email ?? '',
      password: '',
      role: user?.role ?? 'user',
      status: user?.status ?? 'active'
    } as UserFormValues,
    validators: {
      onSubmit: isEdit ? userFormSchema : createUserFormSchema
    },
    onSubmit: async ({ value }) => {
      try {
        if (user) {
          await updateMutation.mutateAsync({
            id: user.id,
            values: {
              name: value.name,
              email: value.email,
              role: value.role,
              status: value.status
            }
          });
          toast.success(t('toastUpdated'));
        } else {
          await createMutation.mutateAsync({
            name: value.name,
            email: value.email,
            password: value.password,
            role: value.role
          });
          toast.success(t('toastCreated'));
        }
        onOpenChange(false);
      } catch (error) {
        const message = error instanceof Error ? error.message : undefined;
        toast.error(message || (isEdit ? t('toastUpdateFailed') : t('toastCreateFailed')));
      }
    }
  });

  useEffect(() => {
    if (!open) form.reset();
  }, [form, open]);

  const { FormTextField, FormSelectField } = useFormFields<UserFormValues>();
  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className='flex flex-col'>
        <SheetHeader>
          <SheetTitle>{isEdit ? t('editTitle') : t('newTitle')}</SheetTitle>
          <SheetDescription>{isEdit ? t('editDesc') : t('newDesc')}</SheetDescription>
        </SheetHeader>

        <div className='flex-1 overflow-auto'>
          <form.AppForm>
            <form.Form id='user-form-sheet' className='space-y-4'>
              <FormTextField
                name='name'
                label={t('formName')}
                required
                placeholder={t('formNamePlaceholder')}
                validators={{
                  onBlur: z.string().trim().min(2, t('formNameError'))
                }}
              />

              <FormTextField
                name='email'
                label={t('formEmail')}
                required
                type='email'
                placeholder='user@example.com'
                validators={{
                  onBlur: z.string().email(t('formEmailError'))
                }}
              />

              {!isEdit && (
                <FormTextField
                  name='password'
                  label={t('formPassword')}
                  required
                  type='password'
                  autoComplete='new-password'
                  placeholder={t('formPasswordPlaceholder')}
                  validators={{
                    onBlur: z.string().min(8, t('formPasswordError'))
                  }}
                />
              )}

              <FormSelectField
                name='role'
                label={t('formRole')}
                required
                options={roleOptions}
                placeholder={t('formRolePlaceholder')}
              />

              {isEdit && (
                <FormSelectField
                  name='status'
                  label={t('formStatus')}
                  required
                  options={statusOptions}
                  placeholder={t('formStatusPlaceholder')}
                />
              )}
            </form.Form>
          </form.AppForm>
        </div>

        <SheetFooter>
          <Button type='button' variant='outline' onClick={() => onOpenChange(false)}>
            {t('cancel')}
          </Button>
          <Button type='submit' form='user-form-sheet' isLoading={isPending}>
            <Icons.check /> {isEdit ? t('formUpdate') : t('formCreate')}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

export function UserFormSheetTrigger() {
  const [open, setOpen] = useState(false);
  const t = useTranslations('Users');

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Icons.add className='mr-2 h-4 w-4' /> {t('addUser')}
      </Button>
      <UserFormSheet open={open} onOpenChange={setOpen} />
    </>
  );
}
