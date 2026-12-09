import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { CreateReviewDto } from '@ktech/shared';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.js';
import type { SubmissionDto } from '../dto/homework.dto.js';
import { HomeworkDao } from '../homework.dao.js';
import { toSubmissionDto } from './submission-mapper.js';

@Injectable()
export class ReviewSubmissionUseCase {
  constructor(private readonly homeworkDao: HomeworkDao) {}

  async execute(
    user: AuthenticatedUser,
    submissionId: string,
    input: CreateReviewDto,
  ): Promise<SubmissionDto> {
    const submission =
      await this.homeworkDao.findSubmissionWithContext(submissionId);
    if (!submission) {
      throw new NotFoundException('Submission not found');
    }

    const scope = await this.homeworkDao.findTeacherAssignment(
      user.userId,
      submission.assignment.lesson.courseId,
      submission.assignment.groupId,
    );
    if (!scope) {
      throw new ForbiddenException(
        'You are not assigned to review this submission',
      );
    }

    const updated = await this.homeworkDao.reviewSubmission(
      submissionId,
      user.userId,
      input.decision,
      input.comment,
    );

    return toSubmissionDto(updated);
  }
}
