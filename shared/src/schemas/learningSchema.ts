import { z } from 'zod';

export const courseSlugSchema = z.enum([
  'ECOLOGY',
  'ENTREPRENEURSHIP',
  'ARDUINO',
  'JOURNALISM',
]);

export const createLessonSchema = z.object({
  courseId: z.string().uuid(),
  title: z.string().trim().min(1).max(160),
  summary: z.string().trim().min(1).max(2000),
  orderIndex: z.number().int().min(1).max(1000).default(1),
  publish: z.boolean().default(false),
});

export const updateLessonSchema = z
  .object({
    title: z.string().trim().min(1).max(160),
    summary: z.string().trim().min(1).max(2000),
    orderIndex: z.number().int().min(1).max(1000),
    publish: z.boolean(),
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided',
  });

export const createMaterialSchema = z.object({
  title: z.string().trim().min(1).max(160),
  content: z.string().trim().min(1).max(20000),
  fileId: z.string().uuid().optional(),
  publish: z.boolean().default(false),
});

export const updateMaterialSchema = z
  .object({
    title: z.string().trim().min(1).max(160),
    content: z.string().trim().min(1).max(20000),
    fileId: z.string().uuid().nullable(),
    publish: z.boolean(),
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided',
  });

export type CourseSlugDto = z.infer<typeof courseSlugSchema>;
export type CreateLessonDto = z.infer<typeof createLessonSchema>;
export type UpdateLessonDto = z.infer<typeof updateLessonSchema>;
export type CreateMaterialDto = z.infer<typeof createMaterialSchema>;
export type UpdateMaterialDto = z.infer<typeof updateMaterialSchema>;
