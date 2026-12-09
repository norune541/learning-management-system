import { z } from 'zod';

export const submissionStatusSchema = z.enum([
  'SUBMITTED',
  'APPROVED',
  'REVISION_REQUIRED',
]);

export const reviewDecisionSchema = z.enum([
  'APPROVED',
  'REVISION_REQUIRED',
]);

export const createAssignmentSchema = z.object({
  lessonId: z.string().uuid(),
  groupId: z.string().uuid(),
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().min(1).max(10000),
  dueAt: z.iso.datetime().optional(),
  publish: z.boolean().default(true),
});

export const updateAssignmentSchema = z
  .object({
    title: z.string().trim().min(1).max(160),
    description: z.string().trim().min(1).max(10000),
    dueAt: z.iso.datetime().nullable(),
    publish: z.boolean(),
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided',
  });

export const createSubmissionSchema = z
  .object({
    answerText: z.string().trim().max(20000).default(''),
    fileId: z.string().uuid().optional(),
  })
  .refine((data) => data.answerText.length > 0 || Boolean(data.fileId), {
    message: 'Either answerText or fileId must be provided',
  });

export const createReviewSchema = z.object({
  decision: reviewDecisionSchema,
  comment: z.string().trim().min(1).max(4000),
});

export const listTeacherReviewQueueQuerySchema = z.object({
  courseId: z.string().uuid().optional(),
  lessonId: z.string().uuid().optional(),
  status: submissionStatusSchema.optional(),
});

export type SubmissionStatusDto = z.infer<typeof submissionStatusSchema>;
export type ReviewDecisionDto = z.infer<typeof reviewDecisionSchema>;
export type CreateAssignmentDto = z.infer<typeof createAssignmentSchema>;
export type UpdateAssignmentDto = z.infer<typeof updateAssignmentSchema>;
export type CreateSubmissionDto = z.infer<typeof createSubmissionSchema>;
export type CreateReviewDto = z.infer<typeof createReviewSchema>;
export type ListTeacherReviewQueueQueryDto = z.infer<
  typeof listTeacherReviewQueueQuerySchema
>;
