import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.js';
import type { AssignmentDetailsDto } from '../dto/homework.dto.js';
import { HomeworkDao } from '../homework.dao.js';

@Injectable()
export class GetAssignmentDetailsUseCase {
  constructor(private readonly homeworkDao: HomeworkDao) {}

  async execute(
    user: AuthenticatedUser,
    assignmentId: string,
  ): Promise<AssignmentDetailsDto> {
    const assignment = await this.homeworkDao.findAssignmentById(assignmentId);
    if (!assignment) {
      throw new NotFoundException('Assignment not found');
    }

    let studentScopeId: string | undefined;

    if (user.role === 'STUDENT') {
      if (!assignment.publishedAt) {
        throw new NotFoundException('Assignment not found');
      }
      const groupIds = await this.homeworkDao.findStudentGroupIds(user.userId);
      if (!groupIds.includes(assignment.groupId)) {
        throw new ForbiddenException('You do not have access to this assignment');
      }
      studentScopeId = user.userId;
    } else if (user.role === 'TEACHER') {
      const scope = await this.homeworkDao.findTeacherAssignment(
        user.userId,
        assignment.lesson.courseId,
        assignment.groupId,
      );
      if (!scope) {
        throw new ForbiddenException(
          'You are not assigned to this course and group',
        );
      }
    } else {
      throw new ForbiddenException('Role cannot view assignment details');
    }

    const submissions = await this.homeworkDao.findSubmissionsForAssignment(
      assignment.id,
      studentScopeId,
    );

    return {
      id: assignment.id,
      lessonId: assignment.lesson.id,
      lessonTitle: assignment.lesson.title,
      courseId: assignment.lesson.course.id,
      courseTitle: assignment.lesson.course.title,
      groupId: assignment.group.id,
      groupName: assignment.group.name,
      title: assignment.title,
      description: assignment.description,
      dueAt: assignment.dueAt,
      publishedAt: assignment.publishedAt,
      submissions: submissions.map((submission) => ({
        id: submission.id,
        assignmentId: submission.assignmentId,
        studentId: submission.student.id,
        studentLogin: submission.student.login,
        studentFirstName: submission.student.firstName,
        studentLastName: submission.student.lastName,
        version: submission.version,
        status: submission.status,
        answerText: submission.answerText,
        submittedAt: submission.submittedAt,
        review: submission.review
          ? {
              id: submission.review.id,
              teacherId: submission.review.teacherId,
              decision: submission.review.decision,
              comment: submission.review.comment,
              reviewedAt: submission.review.reviewedAt,
            }
          : null,
      })),
    };
  }
}
