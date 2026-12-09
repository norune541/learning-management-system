import { Injectable } from '@nestjs/common';
import type { AssistantTypeDto, ListChatsQueryDto } from '@ktech/shared';
import { ChatMessageSender, ChatStatus } from '../../generated/prisma/enums.js';
import { PrismaService } from '../../prisma/prisma.service.js';

const CHAT_CONTEXT_INCLUDE = {
  course: { select: { id: true, title: true } },
  lesson: { select: { id: true, title: true, summary: true } },
} as const;

@Injectable()
export class AssistantDao {
  constructor(private readonly prisma: PrismaService) {}

  findStudentGroupIds(studentId: string) {
    return this.prisma.enrollment
      .findMany({
        where: { studentId },
        select: { groupId: true },
      })
      .then((rows) => rows.map((row) => row.groupId));
  }

  findCourseIdsForGroups(groupIds: string[]) {
    if (groupIds.length === 0) {
      return Promise.resolve<string[]>([]);
    }
    return this.prisma.teacherAssignment
      .findMany({
        where: { groupId: { in: groupIds } },
        select: { courseId: true },
        distinct: ['courseId'],
      })
      .then((rows) => rows.map((row) => row.courseId));
  }

  findCourseById(courseId: string) {
    return this.prisma.course.findUnique({
      where: { id: courseId },
      select: { id: true, title: true },
    });
  }

  findLessonById(lessonId: string) {
    return this.prisma.lesson.findUnique({
      where: { id: lessonId },
      select: {
        id: true,
        courseId: true,
        title: true,
        summary: true,
        publishedAt: true,
      },
    });
  }

  createChat(data: {
    studentId: string;
    assistant: AssistantTypeDto;
    courseId: string | null;
    lessonId: string | null;
    title: string;
  }) {
    return this.prisma.chat.create({
      data,
      include: CHAT_CONTEXT_INCLUDE,
    });
  }

  findChatsForStudent(studentId: string, filters: ListChatsQueryDto) {
    return this.prisma.chat.findMany({
      where: {
        studentId,
        ...(filters.assistant ? { assistant: filters.assistant } : {}),
        ...(filters.status ? { status: filters.status } : {}),
      },
      orderBy: { updatedAt: 'desc' },
      include: CHAT_CONTEXT_INCLUDE,
    });
  }

  findChatById(chatId: string) {
    return this.prisma.chat.findUnique({
      where: { id: chatId },
      include: {
        ...CHAT_CONTEXT_INCLUDE,
        messages: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });
  }

  appendMessagePair(params: {
    chatId: string;
    studentText: string;
    assistantText: string;
    autoTitle?: string;
  }) {
    return this.prisma.$transaction(async (tx) => {
      const studentMessage = await tx.chatMessage.create({
        data: {
          chatId: params.chatId,
          sender: ChatMessageSender.STUDENT,
          text: params.studentText,
        },
      });

      const assistantMessage = await tx.chatMessage.create({
        data: {
          chatId: params.chatId,
          sender: ChatMessageSender.ASSISTANT,
          text: params.assistantText,
        },
      });

      await tx.chat.update({
        where: { id: params.chatId },
        data: {
          updatedAt: new Date(),
          ...(params.autoTitle ? { title: params.autoTitle } : {}),
        },
      });

      return { studentMessage, assistantMessage };
    });
  }

  closeChat(chatId: string) {
    return this.prisma.chat.update({
      where: { id: chatId },
      data: {
        status: ChatStatus.CLOSED,
        closedAt: new Date(),
      },
      include: CHAT_CONTEXT_INCLUDE,
    });
  }
}
