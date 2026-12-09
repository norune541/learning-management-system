import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { UpdateLessonDto } from '@ktech/shared';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.js';
import type { LessonSummaryDto } from '../dto/learning.dto.js';
import { LearningDao } from '../learning.dao.js';

@Injectable()
export class UpdateLessonUseCase {
  constructor(private readonly learningDao: LearningDao) {}

  async execute(
    user: AuthenticatedUser,
    lessonId: string,
    input: UpdateLessonDto,
  ): Promise<LessonSummaryDto> {
    const lesson = await this.learningDao.findLessonById(lessonId);
    if (!lesson) {
      throw new NotFoundException('Lesson not found');
    }

    const assignments = await this.learningDao.findTeacherAssignments(
      user.userId,
    );
    if (!assignments.some((item) => item.courseId === lesson.courseId)) {
      throw new ForbiddenException('You are not assigned to this course');
    }

    let publishedAt: Date | null | undefined;
    if (input.publish === true) {
      publishedAt = lesson.publishedAt ?? new Date();
    } else if (input.publish === false) {
      publishedAt = null;
    }

    const updated = await this.learningDao.updateLesson(lessonId, {
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.summary !== undefined ? { summary: input.summary } : {}),
      ...(input.orderIndex !== undefined ? { orderIndex: input.orderIndex } : {}),
      ...(publishedAt !== undefined ? { publishedAt } : {}),
    });

    return {
      id: updated.id,
      courseId: updated.courseId,
      title: updated.title,
      summary: updated.summary,
      orderIndex: updated.orderIndex,
      publishedAt: updated.publishedAt,
    };
  }
}
