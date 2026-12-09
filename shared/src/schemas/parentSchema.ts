import { z } from 'zod';

export const parentProgressQuerySchema = z
  .object({
    courseId: z.string().uuid().optional(),
    from: z.iso.datetime().optional(),
    to: z.iso.datetime().optional(),
  })
  .refine(
    (query) =>
      !query.from || !query.to || new Date(query.from) <= new Date(query.to),
    {
      message: 'from must not be after to',
      path: ['from'],
    },
  );

export type ParentProgressQueryDto = z.infer<typeof parentProgressQuerySchema>;
