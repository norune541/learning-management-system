import { ForbiddenException, Injectable } from '@nestjs/common';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.js';
import type { CourseGroupDto } from '../dto/learning.dto.js';
import { LearningDao } from '../learning.dao.js';

@Injectable()
export class ListCourseGroupsUseCase {
  constructor(private readonly learningDao: LearningDao) {}

  async execute(
    user: AuthenticatedUser,
    courseId: string,
  ): Promise<CourseGroupDto[]> {
    const groups = await this.learningDao.findTeacherCourseGroups(
      user.userId,
      courseId,
    );
    if (groups.length === 0) {
      throw new ForbiddenException('You are not assigned to this course');
    }

    return groups;
  }
}
