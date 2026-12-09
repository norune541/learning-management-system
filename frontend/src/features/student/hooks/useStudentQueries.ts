import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  CreateChatDto,
  CreateSubmissionDto,
  ListChatsQueryDto,
  ListQuizzesQueryDto,
  SendChatMessageDto,
  SubmitQuizAttemptDto,
} from '@ktech/shared';
import {
  closeAssistantChat,
  createAssistantChat,
  getAssignmentDetails,
  getChatDetails,
  getLessonDetails,
  getQuizBySubmission,
  getQuizDetails,
  listAssistantChats,
  listAssistants,
  listAssignments,
  listCourseLessons,
  listCourses,
  listStudentQuizzes,
  retryQuizGeneration,
  sendChatMessage,
  submitHomework,
  submitQuizAttempt,
  uploadStudentFile,
} from '../api/studentApi';

export const studentQueryKeys = {
  courses: ['student', 'courses'] as const,
  courseLessons: (courseId: string) => ['student', 'courses', courseId, 'lessons'] as const,
  lessonDetails: (lessonId: string) => ['student', 'lessons', lessonId] as const,
  assignments: ['student', 'assignments'] as const,
  assignmentDetails: (assignmentId: string) => ['student', 'assignments', assignmentId] as const,
  quizzes: (query: ListQuizzesQueryDto) => ['student', 'quizzes', query] as const,
  quizDetails: (quizId: string) => ['student', 'quizzes', quizId] as const,
  quizBySubmission: (submissionId: string) =>
    ['student', 'quizzes', 'submission', submissionId] as const,
  assistants: ['student', 'assistants'] as const,
  chats: (query: ListChatsQueryDto) => ['student', 'chats', query] as const,
  chatDetails: (chatId: string) => ['student', 'chats', chatId] as const,
};

export function useCourses(enabled = true) {
  return useQuery({
    queryKey: studentQueryKeys.courses,
    queryFn: listCourses,
    enabled,
  });
}

export function useCourseLessons(courseId: string | undefined) {
  return useQuery({
    queryKey: studentQueryKeys.courseLessons(courseId ?? ''),
    queryFn: () => listCourseLessons(courseId!),
    enabled: Boolean(courseId),
  });
}

export function useLessonDetails(lessonId: string | undefined) {
  return useQuery({
    queryKey: studentQueryKeys.lessonDetails(lessonId ?? ''),
    queryFn: () => getLessonDetails(lessonId!),
    enabled: Boolean(lessonId),
  });
}

export function useAssignments(enabled = true) {
  return useQuery({
    queryKey: studentQueryKeys.assignments,
    queryFn: listAssignments,
    enabled,
  });
}

export function useAssignmentDetails(assignmentId: string | undefined) {
  return useQuery({
    queryKey: studentQueryKeys.assignmentDetails(assignmentId ?? ''),
    queryFn: () => getAssignmentDetails(assignmentId!),
    enabled: Boolean(assignmentId),
  });
}

export function useUploadFile() {
  return useMutation({
    mutationFn: (file: File) => uploadStudentFile(file),
  });
}

export function useSubmitHomework(assignmentId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateSubmissionDto) => submitHomework(assignmentId, input),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: studentQueryKeys.assignments }),
        queryClient.invalidateQueries({
          queryKey: studentQueryKeys.assignmentDetails(assignmentId),
        }),
        queryClient.invalidateQueries({ queryKey: ['student', 'quizzes'] }),
      ]);
    },
  });
}

export function useStudentQuizzes(query: ListQuizzesQueryDto = {}, enabled = true) {
  return useQuery({
    queryKey: studentQueryKeys.quizzes(query),
    queryFn: () => listStudentQuizzes(query),
    enabled,
  });
}

export function useQuizDetails(quizId: string | undefined) {
  return useQuery({
    queryKey: studentQueryKeys.quizDetails(quizId ?? ''),
    queryFn: () => getQuizDetails(quizId!),
    enabled: Boolean(quizId),
    refetchInterval: (query) => (query.state.data?.status === 'GENERATING' ? 3000 : false),
  });
}

export function useQuizBySubmission(submissionId: string | undefined) {
  return useQuery({
    queryKey: studentQueryKeys.quizBySubmission(submissionId ?? ''),
    queryFn: () => getQuizBySubmission(submissionId!),
    enabled: Boolean(submissionId),
    retry: false,
  });
}

export function useSubmitQuizAttempt(quizId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: SubmitQuizAttemptDto) => submitQuizAttempt(quizId, input),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: studentQueryKeys.quizDetails(quizId) }),
        queryClient.invalidateQueries({ queryKey: ['student', 'quizzes'] }),
      ]);
    },
  });
}

export function useRetryQuizGeneration(quizId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => retryQuizGeneration(quizId),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: studentQueryKeys.quizDetails(quizId) }),
        queryClient.invalidateQueries({ queryKey: ['student', 'quizzes'] }),
      ]);
    },
  });
}

export function useAssistants(enabled = true) {
  return useQuery({
    queryKey: studentQueryKeys.assistants,
    queryFn: listAssistants,
    enabled,
  });
}

export function useAssistantChats(query: ListChatsQueryDto = {}, enabled = true) {
  return useQuery({
    queryKey: studentQueryKeys.chats(query),
    queryFn: () => listAssistantChats(query),
    enabled,
  });
}

export function useChatDetails(chatId: string | undefined) {
  return useQuery({
    queryKey: studentQueryKeys.chatDetails(chatId ?? ''),
    queryFn: () => getChatDetails(chatId!),
    enabled: Boolean(chatId),
  });
}

export function useCreateAssistantChat() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateChatDto) => createAssistantChat(input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['student', 'chats'] });
    },
  });
}

export function useSendChatMessage(chatId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: SendChatMessageDto) => sendChatMessage(chatId, input),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: studentQueryKeys.chatDetails(chatId) }),
        queryClient.invalidateQueries({ queryKey: ['student', 'chats'] }),
      ]);
    },
  });
}

export function useCloseAssistantChat(chatId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => closeAssistantChat(chatId),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: studentQueryKeys.chatDetails(chatId) }),
        queryClient.invalidateQueries({ queryKey: ['student', 'chats'] }),
      ]);
    },
  });
}
