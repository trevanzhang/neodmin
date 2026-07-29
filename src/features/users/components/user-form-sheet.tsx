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
import { userSchema, type UserFormValues } from '../schemas/user';
import { useTranslations } from 'next-intl';

interface UserFormSheetProps {
  user?: User;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function UserFormSheet({ user, open, onOpenChange }: UserFormSheetProps) {
  const isEdit = !!user;
  const t = useTranslations('Users');

  const roleOptions = [
    { value: 'Developer', label: t('roles.Developer') },
    { value: 'Designer', label: t('roles.Designer') },
    { value: 'Manager', label: t('roles.Manager') },
    { value: 'QA', label: t('roles.QA') },
    { value: 'DevOps', label: t('roles.DevOps') },
    { value: 'Product Owner', label: t('roles.Product Owner') }
  ];

  const statusOptions = [
    { value: 'Active', label: t('statuses.Active') },
    { value: 'Inactive', label: t('statuses.Inactive') },
    { value: 'Invited', label: t('statuses.Invited') }
  ];

  const createMutation = useMutation({
    ...createUserMutation,
    onError: () => toast.error(t('toastCreateFailed'))
  });

  const updateMutation = useMutation({
    ...updateUserMutation,
    onError: () => toast.error(t('toastUpdateFailed'))
  });

  const form = useAppForm({
    defaultValues: {
      first_name: user?.first_name ?? '',
      last_name: user?.last_name ?? '',
      email: user?.email ?? '',
      phone: user?.phone ?? '',
      role: user?.role ?? '',
      status: user?.status ?? 'Active'
    } as UserFormValues,
    validators: {
      onSubmit: userSchema
    },
    onSubmit: async ({ value }) => {
      if (isEdit) {
        await updateMutation.mutateAsync({ id: user.id, values: value });
        toast.success(t('toastUpdated'));
      } else {
        await createMutation.mutateAsync(value);
        toast.success(t('toastCreated'));
      }
      onOpenChange(false);
    }
  });

  useEffect(() => {
    if (!open && !isEdit) {
      form.reset();
    }
  }, [form, isEdit, open]);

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
              <div className='grid grid-cols-2 gap-4'>
                <FormTextField
                  name='first_name'
                  label={t('formFirstName')}
                  required
                  placeholder='John'
                  validators={{
                    onBlur: z.string().min(2, t('formFirstNameError'))
                  }}
                />
                <FormTextField
                  name='last_name'
                  label={t('formLastName')}
                  required
                  placeholder='Doe'
                  validators={{
                    onBlur: z.string().min(2, t('formLastNameError'))
                  }}
                />
              </div>

              <FormTextField
                name='email'
                label={t('formEmail')}
                required
                type='email'
                placeholder='john@example.com'
                validators={{
                  onBlur: z.string().email(t('formEmailError'))
                }}
              />

              <FormTextField
                name='phone'
                label={t('formPhone')}
                required
                type='tel'
                placeholder='(555) 123-4567'
                validators={{
                  onBlur: z.string().min(1, t('formPhoneError'))
                }}
              />

              <FormSelectField
                name='role'
                label={t('formRole')}
                required
                options={roleOptions}
                placeholder={t('formRolePlaceholder')}
                validators={{
                  onBlur: z.string().min(1, t('formRoleError'))
                }}
              />

              <FormSelectField
                name='status'
                label={t('formStatus')}
                required
                options={statusOptions}
                placeholder={t('formStatusPlaceholder')}
                validators={{
                  onBlur: z.string().min(1, t('formStatusError'))
                }}
              />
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
