import { z } from 'zod';
import { PRODUCT_CATEGORIES, PRODUCT_SORT_FIELDS } from './types';

const productCategorySet = new Set<string>(PRODUCT_CATEGORIES);
const productSortFieldSet = new Set<string>(PRODUCT_SORT_FIELDS);

const categoriesSchema = z
  .string()
  .max(250)
  .refine(
    (value) =>
      value
        .split(/[.,]/)
        .map((category) => category.trim())
        .filter(Boolean)
        .every((category) => productCategorySet.has(category)),
    'Categories contain an unsupported value'
  );

const sortSchema = z
  .string()
  .max(500)
  .refine((value) => {
    try {
      const sort = JSON.parse(value);
      return (
        Array.isArray(sort) &&
        sort.length <= 3 &&
        sort.every(
          (item) =>
            item &&
            typeof item === 'object' &&
            typeof item.id === 'string' &&
            productSortFieldSet.has(item.id) &&
            typeof item.desc === 'boolean'
        )
      );
    } catch {
      return false;
    }
  }, 'Sort must be a valid TanStack sorting array');

export const productFiltersSchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    categories: categoriesSchema.optional(),
    search: z.string().trim().max(100).optional(),
    sort: sortSchema.optional()
  })
  .strict();

export const productMutationPayloadSchema = z
  .object({
    name: z.string().trim().min(2).max(120),
    category: z.enum(PRODUCT_CATEGORIES),
    price: z.number().finite().min(0).max(99_999_999.99).multipleOf(0.01),
    description: z.string().trim().min(10).max(500)
  })
  .strict();
