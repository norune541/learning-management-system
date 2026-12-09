import { z } from 'zod';

export const quizStatusSchema = z.enum(['GENERATING', 'READY', 'FAILED']);

export const listQuizzesQuerySchema = z.object({
  courseId: z.string().uuid().optional(),
  status: quizStatusSchema.optional(),
});

export const submitQuizAttemptSchema = z.object({
  answers: z
    .array(
      z.object({
        questionId: z.string().uuid(),
        selectedIndex: z.number().int().min(0).max(9),
      }),
    )
    .min(1)
    .max(10),
});

export type QuizStatusDto = z.infer<typeof quizStatusSchema>;
export type ListQuizzesQueryDto = z.infer<typeof listQuizzesQuerySchema>;
export type SubmitQuizAttemptDto = z.infer<typeof submitQuizAttemptSchema>;
