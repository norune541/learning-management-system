import { z } from 'zod';

export const userRoleSchema = z.enum(['STUDENT', 'TEACHER', 'PARENT']);

export const registerSchema = z.object({
  login: z
    .string()
    .trim()
    .min(3)
    .max(80)
    .regex(/^[a-zA-Z0-9._@-]+$/)
    .optional(),
  email: z.string().trim().email().max(254),
  password: z.string().min(8).max(72),
  firstName: z.string().trim().max(80).optional(),
  lastName: z.string().trim().max(80).optional(),
});

export const loginSchema = z.object({
  login: z.string().trim().min(1).max(254),
  password: z.string().min(1).max(72),
});

export type UserRoleDto = z.infer<typeof userRoleSchema>;
export type RegisterDto = z.infer<typeof registerSchema>;
export type LoginDto = z.infer<typeof loginSchema>;
