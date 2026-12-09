import { z } from 'zod';

export const assistantTypeSchema = z.enum(['DIANA', 'IKSIK']);
export const chatStatusSchema = z.enum(['ACTIVE', 'CLOSED']);
export const chatMessageSenderSchema = z.enum(['STUDENT', 'ASSISTANT']);

export const createChatSchema = z.object({
  assistant: assistantTypeSchema,
  courseId: z.string().uuid().optional(),
  lessonId: z.string().uuid().optional(),
  title: z.string().trim().min(1).max(120).optional(),
});

export const listChatsQuerySchema = z.object({
  assistant: assistantTypeSchema.optional(),
  status: chatStatusSchema.optional(),
});

export const sendChatMessageSchema = z.object({
  text: z.string().trim().min(1).max(2000),
});

export type AssistantTypeDto = z.infer<typeof assistantTypeSchema>;
export type ChatStatusDto = z.infer<typeof chatStatusSchema>;
export type ChatMessageSenderDto = z.infer<typeof chatMessageSenderSchema>;
export type CreateChatDto = z.infer<typeof createChatSchema>;
export type ListChatsQueryDto = z.infer<typeof listChatsQuerySchema>;
export type SendChatMessageDto = z.infer<typeof sendChatMessageSchema>;
