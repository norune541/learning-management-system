import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { CreateChatDto } from '@ktech/shared';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.js';
import { AssistantDao } from '../assistant.dao.js';
import type { ChatSummaryDto } from '../dto/assistant.dto.js';
import { toChatSummaryDto } from './chat-mapper.js';

@Injectable()
export class CreateChatUseCase {
  constructor(private readonly assistantDao: AssistantDao) {}

  async execute(
    user: AuthenticatedUser,
    input: CreateChatDto,
  ): Promise<ChatSummaryDto> {
    let resolvedCourseId: string | null = null;
    let resolvedLessonId: string | null = null;

    if (input.lessonId || input.courseId) {
      const groupIds = await this.assistantDao.findStudentGroupIds(user.userId);
      const allowedCourseIds =
        await this.assistantDao.findCourseIdsForGroups(groupIds);

      if (input.lessonId) {
        const lesson = await this.assistantDao.findLessonById(input.lessonId);
        if (!lesson || !lesson.publishedAt) {
          throw new NotFoundException('Lesson not found');
        }
        if (input.courseId && input.courseId !== lesson.courseId) {
          throw new BadRequestException(
            'Lesson does not belong to the specified course',
          );
        }
        if (!allowedCourseIds.includes(lesson.courseId)) {
          throw new ForbiddenException('You do not have access to this lesson');
        }
        resolvedCourseId = lesson.courseId;
        resolvedLessonId = lesson.id;
      } else if (input.courseId) {
        const course = await this.assistantDao.findCourseById(input.courseId);
        if (!course) {
          throw new NotFoundException('Course not found');
        }
        if (!allowedCourseIds.includes(course.id)) {
          throw new ForbiddenException('You do not have access to this course');
        }
        resolvedCourseId = course.id;
      }
    }

    const created = await this.assistantDao.createChat({
      studentId: user.userId,
      assistant: input.assistant,
      courseId: resolvedCourseId,
      lessonId: resolvedLessonId,
      title: input.title ?? '',
    });

    return toChatSummaryDto(created);
  }
}
