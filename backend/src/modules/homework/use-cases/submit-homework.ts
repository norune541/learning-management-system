import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { CreateSubmissionDto } from '@ktech/shared';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.js';
import type { SubmissionDto } from '../dto/homework.dto.js';
import { HomeworkDao } from '../homework.dao.js';

@Injectable()
export class SubmitHomeworkUseCase {
  constructor(private readonly homeworkDao: HomeworkDao) {}

  async execute(
    user: AuthenticatedUser,
    assignmentId: string,
    input: CreateSubmissionDto,
  ): Promise<SubmissionDto> {
    const assignment = await this.homeworkDao.findAssignmentById(assignmentId);
    if (!assignment || !assignment.publishedAt) {
      throw new NotFoundException('Assignment not found');
    }

    const groupIds = await this.homeworkDao.findStudentGroupIds(user.userId);
    if (!groupIds.includes(assignment.groupId)) {
      throw new ForbiddenException(
        'You cannot submit homework for another group',
      );
    }

    const created = await this.homeworkDao.createNextSubmissionVersion(
      assignmentId,
      user.userId,
      input.answerText,
    );

    return {
      id: created.id,
      assignmentId: created.assignmentId,
      studentId: created.student.id,
      studentLogin: created.student.login,
      studentFirstName: created.student.firstName,
      studentLastName: created.student.lastName,
      version: created.version,
      status: created.status,
      answerText: created.answerText,
      submittedAt: created.submittedAt,
      review: null,
    };
  }
}
