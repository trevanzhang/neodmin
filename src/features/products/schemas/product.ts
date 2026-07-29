import * as z from 'zod';
import { productMutationPayloadSchema } from '../api/schemas';

export const productSchema = productMutationPayloadSchema;
export type ProductFormValues = z.input<typeof productSchema>;
