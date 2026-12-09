import { z } from 'zod';

export const parentProgressQuerySchema = z.object({
  courseId: z.string().uuid().optional(),
  from: z.iso.datetime().optional(),
  to: z.iso.datetime().optional(),
});

export type ParentProgressQueryDto = z.infer<typeof parentProgressQuerySchema>;
