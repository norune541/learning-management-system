import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.js';
import type { QuizDetailsDto } from '../dto/quiz.dto.js';
import { QuizDao } from '../quiz.dao.js';
import { toQuizDetailsDto } from './quiz-mapper.js';

@Injectable()
export class GetQuizDetailsUseCase {
  constructor(private readonly quizDao: QuizDao) {}

  async execute(
    user: AuthenticatedUser,
    quizId: string,
  ): Promise<QuizDetailsDto> {
    const quiz = await this.quizDao.findQuizDetailsById(quizId);
    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    await this.assertCanViewQuiz(user, quiz);
    return toQuizDetailsDto(quiz);
  }

  async executeBySubmission(
    user: AuthenticatedUser,
    submissionId: string,
  ): Promise<QuizDetailsDto> {
    const quiz = await this.quizDao.findQuizDetailsBySubmissionId(submissionId);
    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    await this.assertCanViewQuiz(user, quiz);
    return toQuizDetailsDto(quiz);
  }

  private async assertCanViewQuiz(
    user: AuthenticatedUser,
    quiz: NonNullable<Awaited<ReturnType<QuizDao['findQuizDetailsById']>>>,
  ): Promise<void> {
    if (user.role === 'STUDENT') {
      if (quiz.submission.studentId !== user.userId) {
        throw new ForbiddenException('You do not have access to this quiz');
      }
      return;
    }

    if (user.role === 'TEACHER') {
      const assignment = await this.quizDao.findTeacherAssignment(
        user.userId,
        quiz.submission.assignment.lesson.courseId,
        quiz.submission.assignment.groupId,
      );
      if (!assignment) {
        throw new ForbiddenException('You do not have access to this quiz');
      }
      return;
    }

    throw new ForbiddenException('Role cannot view quiz details directly');
  }
}
