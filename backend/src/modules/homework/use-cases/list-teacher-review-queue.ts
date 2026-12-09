import { Injectable } from '@nestjs/common';
import type { ListTeacherReviewQueueQueryDto } from '@ktech/shared';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.js';
import type { TeacherReviewQueueItemDto } from '../dto/homework.dto.js';
import { HomeworkDao } from '../homework.dao.js';

@Injectable()
export class ListTeacherReviewQueueUseCase {
  constructor(private readonly homeworkDao: HomeworkDao) {}

  async execute(
    user: AuthenticatedUser,
    query: ListTeacherReviewQueueQueryDto,
  ): Promise<TeacherReviewQueueItemDto[]> {
    const scopes = await this.homeworkDao.findTeacherAssignments(user.userId);
    const items = await this.homeworkDao.findTeacherReviewQueue(scopes, query);

    return items.map((item) => ({
      submissionId: item.id,
      assignmentId: item.assignment.id,
      assignmentTitle: item.assignment.title,
      lessonId: item.assignment.lesson.id,
      lessonTitle: item.assignment.lesson.title,
      courseId: item.assignment.lesson.course.id,
      courseTitle: item.assignment.lesson.course.title,
      groupId: item.assignment.group.id,
      groupName: item.assignment.group.name,
      studentId: item.student.id,
      studentLogin: item.student.login,
      studentFirstName: item.student.firstName,
      studentLastName: item.student.lastName,
      version: item.version,
      status: item.status,
      answerText: item.answerText,
      fileId: item.fileId,
      file: item.file,
      submittedAt: item.submittedAt,
      review: item.review
        ? {
            id: item.review.id,
            teacherId: item.review.teacherId,
            decision: item.review.decision,
            comment: item.review.comment,
            reviewedAt: item.review.reviewedAt,
          }
        : null,
    }));
  }
}
