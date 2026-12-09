import { Injectable } from '@nestjs/common';
import type { ListQuizzesQueryDto } from '@ktech/shared';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.js';
import type { TeacherQuizSummaryDto } from '../dto/quiz.dto.js';
import { QuizDao } from '../quiz.dao.js';
import { toTeacherQuizSummaryDto } from './quiz-mapper.js';

@Injectable()
export class ListTeacherQuizzesUseCase {
  constructor(private readonly quizDao: QuizDao) {}

  async execute(
    user: AuthenticatedUser,
    query: ListQuizzesQueryDto,
  ): Promise<TeacherQuizSummaryDto[]> {
    const scopes = await this.quizDao.findTeacherAssignments(user.userId);
    const quizzes = await this.quizDao.findQuizzesForTeacher(scopes, query);
    return quizzes.map(toTeacherQuizSummaryDto);
  }
}
