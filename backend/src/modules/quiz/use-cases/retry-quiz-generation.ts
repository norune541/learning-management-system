import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.js';
import { QuizStatus } from '../../../generated/prisma/enums.js';
import type { QuizDetailsDto } from '../dto/quiz.dto.js';
import { QuizDao } from '../quiz.dao.js';
import { QuizGenerationService } from '../quiz-generation.service.js';
import { toQuizDetailsDto } from './quiz-mapper.js';

@Injectable()
export class RetryQuizGenerationUseCase {
  constructor(
    private readonly quizDao: QuizDao,
    private readonly quizGenerationService: QuizGenerationService,
  ) {}

  async execute(
    user: AuthenticatedUser,
    quizId: string,
  ): Promise<QuizDetailsDto> {
    const quiz = await this.quizDao.findQuizDetailsById(quizId);
    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    if (user.role === 'STUDENT') {
      if (quiz.submission.studentId !== user.userId) {
        throw new ForbiddenException('You do not have access to this quiz');
      }
    } else if (user.role === 'TEACHER') {
      const assignment = await this.quizDao.findTeacherAssignment(
        user.userId,
        quiz.submission.assignment.lesson.courseId,
        quiz.submission.assignment.groupId,
      );
      if (!assignment) {
        throw new ForbiddenException('You do not have access to this quiz');
      }
    } else {
      throw new ForbiddenException('Role cannot retry quiz generation');
    }

    if (quiz.status !== QuizStatus.FAILED) {
      throw new ConflictException(
        'Quiz generation retry is only available when quiz status is FAILED',
      );
    }

    await this.quizGenerationService.enqueueForSubmission(quiz.submissionId);
    const updated = await this.quizDao.findQuizDetailsById(quizId);
    if (!updated) {
      throw new NotFoundException('Quiz not found');
    }

    return toQuizDetailsDto(updated);
  }
}
