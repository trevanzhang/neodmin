import * as z from 'zod';

export const signInSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8).max(128)
});

export type SignInValues = z.infer<typeof signInSchema>;
