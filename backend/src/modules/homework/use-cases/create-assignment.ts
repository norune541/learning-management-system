import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { CreateAssignmentDto } from '@ktech/shared';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.js';
import type { AssignmentListItemDto } from '../dto/homework.dto.js';
import { HomeworkDao } from '../homework.dao.js';

@Injectable()
export class CreateAssignmentUseCase {
  constructor(private readonly homeworkDao: HomeworkDao) {}

  async execute(
    user: AuthenticatedUser,
    input: CreateAssignmentDto,
  ): Promise<AssignmentListItemDto> {
    const lesson = await this.homeworkDao.findLessonWithCourse(input.lessonId);
    if (!lesson) {
      throw new NotFoundException('Lesson not found');
    }

    const assignmentScope = await this.homeworkDao.findTeacherAssignment(
      user.userId,
      lesson.courseId,
      input.groupId,
    );
    if (!assignmentScope) {
      throw new ForbiddenException(
        'You are not assigned to this course and group',
      );
    }

    const created = await this.homeworkDao.createAssignment({
      lessonId: input.lessonId,
      groupId: input.groupId,
      authorId: user.userId,
      title: input.title,
      description: input.description,
      dueAt: input.dueAt ? new Date(input.dueAt) : null,
      publishedAt: input.publish ? new Date() : null,
    });

    return {
      id: created.id,
      lessonId: created.lesson.id,
      lessonTitle: created.lesson.title,
      courseId: created.lesson.course.id,
      courseSlug: created.lesson.course.slug,
      courseTitle: created.lesson.course.title,
      groupId: created.group.id,
      groupName: created.group.name,
      title: created.title,
      description: created.description,
      dueAt: created.dueAt,
      publishedAt: created.publishedAt,
      currentStatus: 'NOT_SUBMITTED',
      latestVersion: null,
    };
  }
}
