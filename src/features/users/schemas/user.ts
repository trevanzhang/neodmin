import { APP_ROLES, USER_STATUSES } from '../api/types';
import * as z from 'zod';

const nameSchema = z.string().trim().min(2).max(100);
const emailSchema = z.string().trim().toLowerCase().email().max(320);
const roleSchema = z.enum(APP_ROLES);
const statusSchema = z.enum(USER_STATUSES);

export const createUserSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: z.string().min(8).max(128),
  role: roleSchema
});

export const updateUserSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  role: roleSchema,
  status: statusSchema
});

export const userFormSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: z.string().max(128),
  role: roleSchema,
  status: statusSchema
});

export const createUserFormSchema = userFormSchema.extend({
  password: z.string().min(8).max(128)
});

export type UserFormValues = z.infer<typeof userFormSchema>;
