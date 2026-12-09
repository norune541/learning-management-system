import { ForbiddenException, Injectable } from '@nestjs/common';
import type { CreateLessonDto } from '@ktech/shared';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.js';
import type { LessonSummaryDto } from '../dto/learning.dto.js';
import { LearningDao } from '../learning.dao.js';

@Injectable()
export class CreateLessonUseCase {
  constructor(private readonly learningDao: LearningDao) {}

  async execute(
    user: AuthenticatedUser,
    input: CreateLessonDto,
  ): Promise<LessonSummaryDto> {
    const assignments = await this.learningDao.findTeacherAssignments(
      user.userId,
    );
    if (!assignments.some((item) => item.courseId === input.courseId)) {
      throw new ForbiddenException('You are not assigned to this course');
    }

    const lesson = await this.learningDao.createLesson({
      courseId: input.courseId,
      title: input.title,
      summary: input.summary,
      orderIndex: input.orderIndex,
      publishedAt: input.publish ? new Date() : null,
    });

    return {
      id: lesson.id,
      courseId: lesson.courseId,
      title: lesson.title,
      summary: lesson.summary,
      orderIndex: lesson.orderIndex,
      publishedAt: lesson.publishedAt,
    };
  }
}
