import {
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
  Optional,
} from '@nestjs/common';
import type { CreateSubmissionDto } from '@ktech/shared';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.js';
import { FilesDao } from '../../files/files.dao.js';
import { QuizGenerationService } from '../../quiz/quiz-generation.service.js';
import type { SubmissionDto } from '../dto/homework.dto.js';
import { HomeworkDao } from '../homework.dao.js';
import { toSubmissionDto } from './submission-mapper.js';

@Injectable()
export class SubmitHomeworkUseCase {
  private readonly logger = new Logger(SubmitHomeworkUseCase.name);

  constructor(
    private readonly homeworkDao: HomeworkDao,
    private readonly filesDao: FilesDao,
    @Optional()
    private readonly quizGenerationService?: QuizGenerationService,
  ) {}

  async execute(
    user: AuthenticatedUser,
    assignmentId: string,
    input: CreateSubmissionDto,
  ): Promise<SubmissionDto> {
    const assignment = await this.homeworkDao.findAssignmentById(assignmentId);
    if (
      !assignment ||
      !assignment.publishedAt ||
      !assignment.lesson.publishedAt
    ) {
      throw new NotFoundException('Assignment not found');
    }

    const groupIds = await this.homeworkDao.findStudentGroupIds(user.userId);
    if (!groupIds.includes(assignment.groupId)) {
      throw new ForbiddenException(
        'You cannot submit homework for another group',
      );
    }

    if (input.fileId) {
      await this.filesDao.assertFileAttachableByUser(input.fileId, user.userId);
    }

    const created = await this.homeworkDao.createNextSubmissionVersion(
      assignmentId,
      user.userId,
      input.answerText,
      input.fileId ?? null,
    );

    if (this.quizGenerationService) {
      try {
        await this.quizGenerationService.enqueueForSubmission(created.id);
      } catch (error) {
        const reason = error instanceof Error ? error.message : 'Unknown error';
        this.logger.warn(
          `Failed to enqueue AI quiz for submission ${created.id}: ${reason}`,
        );
      }
    }

    return toSubmissionDto(created);
  }
}
