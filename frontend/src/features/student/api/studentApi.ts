import { z } from 'zod';
import {
  createChatSchema,
  createSubmissionSchema,
  listChatsQuerySchema,
  listQuizzesQuerySchema,
  sendChatMessageSchema,
  submitQuizAttemptSchema,
  type components,
  type CreateChatDto,
  type CreateSubmissionDto,
  type ListChatsQueryDto,
  type ListQuizzesQueryDto,
  type SendChatMessageDto,
  type SubmitQuizAttemptDto,
} from '@ktech/shared';
import { UnauthorizedError } from '@/common/api/authApi';
import { protectedApi } from '@/common/api/protectedApi';

export type CourseSummary = components['schemas']['CourseSummaryDto'];
export type LessonSummary = components['schemas']['LessonSummaryDto'];
export type LessonDetails = components['schemas']['LessonDetailsDto'];
export type Material = components['schemas']['MaterialDto'];
export type FileAttachment = components['schemas']['FileAttachmentDto'];
export type FileMetadata = components['schemas']['FileMetadataDto'];
export type AssignmentListItem = components['schemas']['AssignmentListItemDto'];
export type AssignmentDetails = components['schemas']['AssignmentDetailsDto'];
export type Submission = components['schemas']['SubmissionDto'];
export type QuizSummary = components['schemas']['QuizSummaryDto'];
export type QuizDetails = components['schemas']['QuizDetailsDto'];
export type QuizAttempt = components['schemas']['QuizAttemptDto'];
export type AssistantInfo = components['schemas']['AssistantInfoDto'];
export type ChatSummary = components['schemas']['ChatSummaryDto'];
export type ChatDetails = components['schemas']['ChatDetailsDto'];
export type ChatMessage = components['schemas']['ChatMessageDto'];
export type SendChatMessageResponse = components['schemas']['SendChatMessageResponseDto'];

const uuidSchema = z.string().uuid('Некорректный идентификатор.');

export const MAX_UPLOAD_SIZE_BYTES = 20 * 1024 * 1024;
export const ALLOWED_FILE_EXTENSIONS = ['pdf', 'docx', 'png', 'jpg', 'jpeg', 'txt', 'ino'] as const;

export const uploadFileSchema = z
  .custom<File>((value) => value instanceof File, 'Выберите файл для загрузки.')
  .refine((file) => file.size > 0, 'Файл не должен быть пустым.')
  .refine(
    (file) => file.size <= MAX_UPLOAD_SIZE_BYTES,
    'Размер файла не должен превышать 20 МБ.',
  )
  .refine((file) => {
    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
    return (ALLOWED_FILE_EXTENSIONS as readonly string[]).includes(ext);
  }, 'Поддерживаются форматы PDF, DOCX, PNG, JPEG, TXT и INO.');

export class ApiRequestError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
  }
}

function extractApiMessage(error: unknown, status: number): string {
  if (typeof error === 'object' && error !== null && 'message' in error) {
    const raw = (error as { message: unknown }).message;
    const text = Array.isArray(raw) ? raw.join(', ') : String(raw);
    if (text.trim().length > 0) return text;
  }
  if (status === 403) return 'У тебя нет доступа к этому разделу.';
  if (status === 404) return 'Запрошенные данные не найдены.';
  if (status === 409) return 'Действие сейчас недоступно для текущего состояния.';
  if (status === 413) return 'Файл превышает допустимый размер (20 МБ).';
  if (status === 503) return 'Сервис временно недоступен. Попробуй позже или обратись к учителю.';
  return 'Не удалось выполнить запрос. Проверь подключение и попробуй ещё раз.';
}

function unwrapResponse<T>(
  result: { data?: T; error?: unknown; response: Response },
  fallbackMessage: string,
): T {
  if (result.response.status === 401) throw new UnauthorizedError();
  if (result.error !== undefined || !result.response.ok) {
    throw new ApiRequestError(
      extractApiMessage(result.error, result.response.status),
      result.response.status,
    );
  }
  if (result.data === undefined) {
    throw new ApiRequestError(fallbackMessage, result.response.status);
  }
  return result.data;
}

function validateUuid(value: string): string {
  const parsed = uuidSchema.safeParse(value);
  if (!parsed.success) {
    throw new ApiRequestError(parsed.error.issues[0]?.message ?? 'Некорректный UUID.', 400);
  }
  return parsed.data;
}

export async function listCourses(): Promise<CourseSummary[]> {
  const result = await protectedApi.GET('/api/learning/courses');
  return unwrapResponse(result, 'Сервер не вернул список курсов.');
}

export async function listCourseLessons(courseId: string): Promise<LessonSummary[]> {
  const validCourseId = validateUuid(courseId);
  const result = await protectedApi.GET('/api/learning/courses/{courseId}/lessons', {
    params: { path: { courseId: validCourseId } },
  });
  return unwrapResponse(result, 'Сервер не вернул уроки курса.');
}

export async function getLessonDetails(lessonId: string): Promise<LessonDetails> {
  const validLessonId = validateUuid(lessonId);
  const result = await protectedApi.GET('/api/learning/lessons/{lessonId}', {
    params: { path: { lessonId: validLessonId } },
  });
  return unwrapResponse(result, 'Сервер не вернул данные урока.');
}

export async function listAssignments(): Promise<AssignmentListItem[]> {
  const result = await protectedApi.GET('/api/homework/assignments');
  return unwrapResponse(result, 'Сервер не вернул список заданий.');
}

export async function getAssignmentDetails(assignmentId: string): Promise<AssignmentDetails> {
  const validAssignmentId = validateUuid(assignmentId);
  const result = await protectedApi.GET('/api/homework/assignments/{assignmentId}', {
    params: { path: { assignmentId: validAssignmentId } },
  });
  return unwrapResponse(result, 'Сервер не вернул данные задания.');
}

export async function uploadStudentFile(file: File): Promise<FileMetadata> {
  const parsed = uploadFileSchema.safeParse(file);
  if (!parsed.success) {
    throw new ApiRequestError(parsed.error.issues[0]?.message ?? 'Недопустимый файл.', 400);
  }
  const formData = new FormData();
  formData.append('file', parsed.data);

  const result = await protectedApi.POST('/api/files/upload', {
    body: formData as unknown as { file: string },
    bodySerializer: (body) => body as unknown as BodyInit,
  });
  return unwrapResponse(result, 'Сервер не вернул данные загруженного файла.');
}

export async function downloadStudentFile(fileId: string, filename: string): Promise<void> {
  const validFileId = validateUuid(fileId);
  const result = await protectedApi.GET('/api/files/{fileId}/download', {
    params: { path: { fileId: validFileId } },
    parseAs: 'blob',
  });
  if (result.response.status === 401) throw new UnauthorizedError();
  if (result.error !== undefined || !result.response.ok || !(result.data instanceof Blob)) {
    throw new ApiRequestError(
      extractApiMessage(result.error, result.response.status),
      result.response.status,
    );
  }
  const objectUrl = URL.createObjectURL(result.data);
  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = filename;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(objectUrl);
}

export async function submitHomework(
  assignmentId: string,
  input: CreateSubmissionDto,
): Promise<Submission> {
  const validAssignmentId = validateUuid(assignmentId);
  const parsed = createSubmissionSchema.safeParse(input);
  if (!parsed.success) {
    throw new ApiRequestError(
      parsed.error.issues[0]?.message ?? 'Напиши ответ или прикрепи файл.',
      400,
    );
  }
  const result = await protectedApi.POST('/api/homework/assignments/{assignmentId}/submissions', {
    params: { path: { assignmentId: validAssignmentId } },
    body: parsed.data,
  });
  return unwrapResponse(result, 'Сервер не вернул подтверждение отправки.');
}

export async function listStudentQuizzes(query: ListQuizzesQueryDto = {}): Promise<QuizSummary[]> {
  const parsed = listQuizzesQuerySchema.safeParse(query);
  if (!parsed.success) {
    throw new ApiRequestError(parsed.error.issues[0]?.message ?? 'Некорректный фильтр.', 400);
  }
  const result = await protectedApi.GET('/api/quizzes', {
    params: { query: parsed.data },
  });
  return unwrapResponse(result, 'Сервер не вернул список тестов.');
}

export async function getQuizDetails(quizId: string): Promise<QuizDetails> {
  const validQuizId = validateUuid(quizId);
  const result = await protectedApi.GET('/api/quizzes/{quizId}', {
    params: { path: { quizId: validQuizId } },
  });
  return unwrapResponse(result, 'Сервер не вернул данные теста.');
}

export async function getQuizBySubmission(submissionId: string): Promise<QuizDetails> {
  const validSubmissionId = validateUuid(submissionId);
  const result = await protectedApi.GET('/api/quizzes/submission/{submissionId}', {
    params: { path: { submissionId: validSubmissionId } },
  });
  return unwrapResponse(result, 'Сервер не вернул тест по работе.');
}

export async function submitQuizAttempt(
  quizId: string,
  input: SubmitQuizAttemptDto,
): Promise<QuizAttempt> {
  const validQuizId = validateUuid(quizId);
  const parsed = submitQuizAttemptSchema.safeParse(input);
  if (!parsed.success) {
    throw new ApiRequestError(
      parsed.error.issues[0]?.message ?? 'Выбери ответ на все вопросы теста.',
      400,
    );
  }
  const result = await protectedApi.POST('/api/quizzes/{quizId}/attempts', {
    params: { path: { quizId: validQuizId } },
    body: parsed.data,
  });
  return unwrapResponse(result, 'Сервер не вернул результат теста.');
}

export async function retryQuizGeneration(quizId: string): Promise<QuizDetails> {
  const validQuizId = validateUuid(quizId);
  const result = await protectedApi.POST('/api/quizzes/{quizId}/retry', {
    params: { path: { quizId: validQuizId } },
  });
  return unwrapResponse(result, 'Сервер не вернул обновлённый статус теста.');
}

export async function listAssistants(): Promise<AssistantInfo[]> {
  const result = await protectedApi.GET('/api/assistant/assistants');
  return unwrapResponse(result, 'Сервер не вернул список помощников.');
}

export async function listAssistantChats(query: ListChatsQueryDto = {}): Promise<ChatSummary[]> {
  const parsed = listChatsQuerySchema.safeParse(query);
  if (!parsed.success) {
    throw new ApiRequestError(parsed.error.issues[0]?.message ?? 'Некорректный фильтр чатов.', 400);
  }
  const result = await protectedApi.GET('/api/assistant/chats', {
    params: { query: parsed.data },
  });
  return unwrapResponse(result, 'Сервер не вернул список диалогов.');
}

export async function createAssistantChat(input: CreateChatDto): Promise<ChatSummary> {
  const parsed = createChatSchema.safeParse(input);
  if (!parsed.success) {
    throw new ApiRequestError(
      parsed.error.issues[0]?.message ?? 'Проверь параметры создания чата.',
      400,
    );
  }
  const result = await protectedApi.POST('/api/assistant/chats', {
    body: parsed.data,
  });
  return unwrapResponse(result, 'Сервер не вернул созданный диалог.');
}

export async function getChatDetails(chatId: string): Promise<ChatDetails> {
  const validChatId = validateUuid(chatId);
  const result = await protectedApi.GET('/api/assistant/chats/{chatId}', {
    params: { path: { chatId: validChatId } },
  });
  return unwrapResponse(result, 'Сервер не вернул историю сообщений.');
}

export async function sendChatMessage(
  chatId: string,
  input: SendChatMessageDto,
): Promise<SendChatMessageResponse> {
  const validChatId = validateUuid(chatId);
  const parsed = sendChatMessageSchema.safeParse(input);
  if (!parsed.success) {
    throw new ApiRequestError(
      parsed.error.issues[0]?.message ?? 'Введи сообщение (до 2000 символов).',
      400,
    );
  }
  const result = await protectedApi.POST('/api/assistant/chats/{chatId}/messages', {
    params: { path: { chatId: validChatId } },
    body: parsed.data,
  });
  return unwrapResponse(result, 'Сервер не вернул ответ помощника.');
}

export async function closeAssistantChat(chatId: string): Promise<ChatSummary> {
  const validChatId = validateUuid(chatId);
  const result = await protectedApi.POST('/api/assistant/chats/{chatId}/close', {
    params: { path: { chatId: validChatId } },
  });
  return unwrapResponse(result, 'Сервер не вернул статус закрытого чата.');
}
