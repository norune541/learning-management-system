import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { UpdateAssignmentDto } from '@ktech/shared';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.js';
import type { AssignmentListItemDto } from '../dto/homework.dto.js';
import { HomeworkDao } from '../homework.dao.js';

@Injectable()
export class UpdateAssignmentUseCase {
  constructor(private readonly homeworkDao: HomeworkDao) {}

  async execute(
    user: AuthenticatedUser,
    assignmentId: string,
    input: UpdateAssignmentDto,
  ): Promise<AssignmentListItemDto> {
    const existing = await this.homeworkDao.findAssignmentById(assignmentId);
    if (!existing) {
      throw new NotFoundException('Assignment not found');
    }

    const scope = await this.homeworkDao.findTeacherAssignment(
      user.userId,
      existing.lesson.courseId,
      existing.groupId,
    );
    if (!scope) {
      throw new ForbiddenException(
        'You are not assigned to this course and group',
      );
    }

    let publishedAt: Date | null | undefined;
    if (input.publish === true) {
      publishedAt = existing.publishedAt ?? new Date();
    } else if (input.publish === false) {
      publishedAt = null;
    }

    let dueAt: Date | null | undefined;
    if (input.dueAt === null) {
      dueAt = null;
    } else if (input.dueAt !== undefined) {
      dueAt = new Date(input.dueAt);
    }

    const updated = await this.homeworkDao.updateAssignment(assignmentId, {
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.description !== undefined
        ? { description: input.description }
        : {}),
      ...(dueAt !== undefined ? { dueAt } : {}),
      ...(publishedAt !== undefined ? { publishedAt } : {}),
    });

    return {
      id: updated.id,
      lessonId: updated.lesson.id,
      lessonTitle: updated.lesson.title,
      courseId: updated.lesson.course.id,
      courseSlug: updated.lesson.course.slug,
      courseTitle: updated.lesson.course.title,
      groupId: updated.group.id,
      groupName: updated.group.name,
      title: updated.title,
      description: updated.description,
      dueAt: updated.dueAt,
      publishedAt: updated.publishedAt,
      currentStatus: 'NOT_SUBMITTED',
      latestVersion: null,
    };
  }
}
