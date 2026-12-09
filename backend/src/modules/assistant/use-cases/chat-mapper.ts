import type {
  AssistantTypeDto,
  ChatMessageSenderDto,
  ChatStatusDto,
} from '@ktech/shared';
import type {
  ChatDetailsDto,
  ChatMessageDto,
  ChatSummaryDto,
} from '../dto/assistant.dto.js';

type ChatRecord = {
  id: string;
  assistant: AssistantTypeDto;
  status: ChatStatusDto;
  title: string;
  courseId: string | null;
  lessonId: string | null;
  createdAt: Date;
  updatedAt: Date;
  closedAt: Date | null;
  course: { id: string; title: string } | null;
  lesson: { id: string; title: string } | null;
};

type MessageRecord = {
  id: string;
  chatId: string;
  sender: ChatMessageSenderDto;
  text: string;
  createdAt: Date;
};

export function toChatSummaryDto(chat: ChatRecord): ChatSummaryDto {
  return {
    id: chat.id,
    assistant: chat.assistant,
    status: chat.status,
    title: chat.title,
    courseId: chat.courseId,
    courseTitle: chat.course ? chat.course.title : null,
    lessonId: chat.lessonId,
    lessonTitle: chat.lesson ? chat.lesson.title : null,
    createdAt: chat.createdAt,
    updatedAt: chat.updatedAt,
    closedAt: chat.closedAt,
  };
}

export function toChatMessageDto(message: MessageRecord): ChatMessageDto {
  return {
    id: message.id,
    chatId: message.chatId,
    sender: message.sender,
    text: message.text,
    createdAt: message.createdAt,
  };
}

export function toChatDetailsDto(
  chat: ChatRecord & { messages: MessageRecord[] },
): ChatDetailsDto {
  return {
    ...toChatSummaryDto(chat),
    messages: chat.messages.map(toChatMessageDto),
  };
}
