import { ForbiddenException, Injectable } from '@nestjs/common';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.js';
import type { AssignmentListItemDto } from '../dto/homework.dto.js';
import { HomeworkDao } from '../homework.dao.js';

@Injectable()
export class ListAssignmentsUseCase {
  constructor(private readonly homeworkDao: HomeworkDao) {}

  async execute(user: AuthenticatedUser): Promise<AssignmentListItemDto[]> {
    if (user.role === 'STUDENT') {
      const groupIds = await this.homeworkDao.findStudentGroupIds(user.userId);
      const assignments = await this.homeworkDao.findAssignmentsForStudent(
        user.userId,
        groupIds,
      );

      return assignments.map((assignment) => {
        const latest = assignment.submissions[0];
        return {
          id: assignment.id,
          lessonId: assignment.lesson.id,
          lessonTitle: assignment.lesson.title,
          courseId: assignment.lesson.course.id,
          courseSlug: assignment.lesson.course.slug,
          courseTitle: assignment.lesson.course.title,
          groupId: assignment.group.id,
          groupName: assignment.group.name,
          title: assignment.title,
          description: assignment.description,
          dueAt: assignment.dueAt,
          publishedAt: assignment.publishedAt,
          currentStatus: latest ? latest.status : 'NOT_SUBMITTED',
          latestVersion: latest ? latest.version : null,
        };
      });
    }

    if (user.role === 'TEACHER') {
      const scopes = await this.homeworkDao.findTeacherAssignments(user.userId);
      const assignments =
        await this.homeworkDao.findAssignmentsForTeacher(scopes);

      return assignments.map((assignment) => ({
        id: assignment.id,
        lessonId: assignment.lesson.id,
        lessonTitle: assignment.lesson.title,
        courseId: assignment.lesson.course.id,
        courseSlug: assignment.lesson.course.slug,
        courseTitle: assignment.lesson.course.title,
        groupId: assignment.group.id,
        groupName: assignment.group.name,
        title: assignment.title,
        description: assignment.description,
        dueAt: assignment.dueAt,
        publishedAt: assignment.publishedAt,
        currentStatus: 'NOT_SUBMITTED',
        latestVersion: null,
      }));
    }

    throw new ForbiddenException('Role cannot list homework assignments');
  }
}
