import {
  ForbiddenException,
  Injectable,
  NotFoundException,
  Optional,
} from '@nestjs/common';
import type { CreateReviewDto } from '@ktech/shared';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.js';
import { AuditService } from '../../audit/audit.service.js';
import type { SubmissionDto } from '../dto/homework.dto.js';
import { HomeworkDao } from '../homework.dao.js';
import { toSubmissionDto } from './submission-mapper.js';

@Injectable()
export class ReviewSubmissionUseCase {
  constructor(
    private readonly homeworkDao: HomeworkDao,
    @Optional() private readonly audit?: AuditService,
  ) {}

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
      void this.audit?.log({
        actorId: user.userId,
        action: 'HOMEWORK_REVIEW_ACCESS',
        entityType: 'Submission',
        entityId: submissionId,
        outcome: 'DENIED',
      });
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

    void this.audit?.log({
      actorId: user.userId,
      action: 'HOMEWORK_REVIEWED',
      entityType: 'Submission',
      entityId: updated.id,
      metadata: { decision: input.decision, status: updated.status },
    });

    return toSubmissionDto(updated);
  }
}
