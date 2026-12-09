import { Injectable } from '@nestjs/common';
import type { ListQuizzesQueryDto } from '@ktech/shared';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.js';
import type { QuizSummaryDto } from '../dto/quiz.dto.js';
import { QuizDao } from '../quiz.dao.js';
import { toQuizSummaryDto } from './quiz-mapper.js';

@Injectable()
export class ListStudentQuizzesUseCase {
  constructor(private readonly quizDao: QuizDao) {}

  async execute(
    user: AuthenticatedUser,
    query: ListQuizzesQueryDto,
  ): Promise<QuizSummaryDto[]> {
    const quizzes = await this.quizDao.findQuizzesForStudent(
      user.userId,
      query,
    );
    return quizzes.map(toQuizSummaryDto);
  }
}
