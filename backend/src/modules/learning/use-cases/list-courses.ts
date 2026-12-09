import { ForbiddenException, Injectable } from '@nestjs/common';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.js';
import type { CourseSummaryDto } from '../dto/learning.dto.js';
import { LearningDao } from '../learning.dao.js';

@Injectable()
export class ListCoursesUseCase {
  constructor(private readonly learningDao: LearningDao) {}

  async execute(user: AuthenticatedUser): Promise<CourseSummaryDto[]> {
    let courseIds: string[];
    let publishedLessonsOnly = false;

    if (user.role === 'STUDENT') {
      const groupIds = await this.learningDao.findStudentGroupIds(user.userId);
      courseIds = await this.learningDao.findCourseIdsForGroups(groupIds);
      publishedLessonsOnly = true;
    } else if (user.role === 'TEACHER') {
      const assignments = await this.learningDao.findTeacherAssignments(
        user.userId,
      );
      courseIds = [...new Set(assignments.map((item) => item.courseId))];
    } else {
      throw new ForbiddenException('Role cannot list learning courses directly');
    }

    const courses = await this.learningDao.findCoursesByIds(
      courseIds,
      publishedLessonsOnly,
    );

    return courses.map((course) => ({
      id: course.id,
      slug: course.slug,
      title: course.title,
      description: course.description,
      accentColor: course.accentColor,
      iconName: course.iconName,
      lessonsCount: course._count.lessons,
    }));
  }
}
