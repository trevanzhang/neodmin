'use client';

import { useAppForm, useFormFields } from '@/components/ui/tanstack-form';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { createProductMutation, updateProductMutation } from '../api/mutations';
import type { Product } from '../api/types';
import { useMutation } from '@tanstack/react-query';
import { useRouter } from '@/i18n/navigation';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import * as z from 'zod';
import { productSchema, type ProductFormValues } from '@/features/products/schemas/product';

export default function ProductForm({
  initialData,
  pageTitle
}: {
  initialData: Product | null;
  pageTitle: string;
}) {
  const router = useRouter();
  const t = useTranslations('Products');
  const isEdit = !!initialData;

  const categoryOptions = [
    { value: 'beauty', label: t('categories.Beauty Products') },
    { value: 'electronics', label: t('categories.Electronics') },
    { value: 'home', label: t('categories.Home & Garden') },
    { value: 'sports', label: t('categories.Sports & Outdoors') }
  ];

  const createMutation = useMutation({
    ...createProductMutation,
    onSuccess: () => {
      toast.success(t('toastCreated'));
      router.push('/dashboard/product');
    },
    onError: () => {
      toast.error(t('toastCreateFailed'));
    }
  });

  const updateMutation = useMutation({
    ...updateProductMutation,
    onSuccess: () => {
      toast.success(t('toastUpdated'));
      router.push('/dashboard/product');
    },
    onError: () => {
      toast.error(t('toastUpdateFailed'));
    }
  });

  const form = useAppForm({
    defaultValues: {
      image: undefined,
      name: initialData?.name ?? '',
      category: initialData?.category ?? '',
      price: initialData?.price,
      description: initialData?.description ?? ''
    } as ProductFormValues,
    validators: {
      onSubmit: productSchema
    },
    onSubmit: ({ value }) => {
      const payload = {
        name: value.name,
        category: value.category,
        price: value.price!,
        description: value.description
      };

      if (isEdit) {
        updateMutation.mutate({ id: initialData.id, values: payload });
      } else {
        createMutation.mutate(payload);
      }
    }
  });

  const { FormTextField, FormSelectField, FormTextareaField, FormFileUploadField } =
    useFormFields<ProductFormValues>();

  return (
    <Card className='mx-auto w-full'>
      <CardHeader>
        <CardTitle className='text-left text-2xl font-bold'>{pageTitle}</CardTitle>
      </CardHeader>
      <CardContent>
        <form.AppForm>
          <form.Form className='space-y-8'>
            <FormFileUploadField
              name='image'
              label={t('formImage')}
              description={t('formImageDesc')}
              maxSize={5 * 1024 * 1024}
              maxFiles={4}
            />

            <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
              <FormTextField
                name='name'
                label={t('formName')}
                required
                placeholder={t('formNamePlaceholder')}
                validators={{
                  onBlur: z.string().min(2, t('formNameError'))
                }}
              />

              <FormSelectField
                name='category'
                label={t('formCategory')}
                required
                options={categoryOptions}
                placeholder={t('formCategoryPlaceholder')}
                validators={{
                  onBlur: z.string().min(1, t('formCategoryError'))
                }}
              />

              <FormTextField
                name='price'
                label={t('formPrice')}
                required
                type='number'
                min={0}
                step={0.01}
                placeholder={t('formPricePlaceholder')}
                validators={{
                  onBlur: z.number({ message: t('formPriceError') })
                }}
              />
            </div>

            <FormTextareaField
              name='description'
              label={t('formDescription')}
              required
              placeholder={t('formDescriptionPlaceholder')}
              maxLength={500}
              rows={4}
              validators={{
                onBlur: z.string().min(10, t('formDescriptionError'))
              }}
            />

            <div className='flex justify-end gap-2'>
              <Button type='button' variant='outline' onClick={() => router.back()}>
                {t('formBack')}
              </Button>
              <form.SubmitButton>{isEdit ? t('formUpdate') : t('formAdd')}</form.SubmitButton>
            </div>
          </form.Form>
        </form.AppForm>
      </CardContent>
    </Card>
  );
}
