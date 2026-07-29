import { createUserSchema, updateUserSchema } from '../schemas/user';
import { z } from 'zod';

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
            item.id.length <= 50 &&
            typeof item.desc === 'boolean'
        )
      );
    } catch {
      return false;
    }
  }, 'Sort must be a valid TanStack sorting array');

export const userFiltersSchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    roles: z.string().max(250).optional(),
    search: z.string().trim().max(100).optional(),
    sort: sortSchema.optional()
  })
  .strict();

export const createUserPayloadSchema = createUserSchema.strict();
export const updateUserPayloadSchema = updateUserSchema.strict();
