import { ForbiddenException, Injectable } from '@nestjs/common';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.js';
import type { LessonSummaryDto } from '../dto/learning.dto.js';
import { LearningDao } from '../learning.dao.js';

@Injectable()
export class ListCourseLessonsUseCase {
  constructor(private readonly learningDao: LearningDao) {}

  async execute(
    user: AuthenticatedUser,
    courseId: string,
  ): Promise<LessonSummaryDto[]> {
    let publishedOnly = false;

    if (user.role === 'STUDENT') {
      const groupIds = await this.learningDao.findStudentGroupIds(user.userId);
      const allowedCourseIds =
        await this.learningDao.findCourseIdsForGroups(groupIds);
      if (!allowedCourseIds.includes(courseId)) {
        throw new ForbiddenException('You do not have access to this course');
      }
      publishedOnly = true;
    } else if (user.role === 'TEACHER') {
      const assignments = await this.learningDao.findTeacherAssignments(
        user.userId,
      );
      if (!assignments.some((item) => item.courseId === courseId)) {
        throw new ForbiddenException('You are not assigned to this course');
      }
    } else {
      throw new ForbiddenException('Role cannot access course lessons directly');
    }

    const lessons = await this.learningDao.findLessonsByCourseId(
      courseId,
      publishedOnly,
    );

    return lessons.map((lesson) => ({
      id: lesson.id,
      courseId: lesson.courseId,
      title: lesson.title,
      summary: lesson.summary,
      orderIndex: lesson.orderIndex,
      publishedAt: lesson.publishedAt,
    }));
  }
}
