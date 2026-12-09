import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { ClaudeModule } from '../claude/claude.module.js';
import { FilesModule } from '../files/files.module.js';
import { QuizController } from './quiz.controller.js';
import { QuizDao } from './quiz.dao.js';
import { QuizGenerationService } from './quiz-generation.service.js';
import { GetQuizDetailsUseCase } from './use-cases/get-quiz-details.js';
import { ListStudentQuizzesUseCase } from './use-cases/list-student-quizzes.js';
import { ListTeacherQuizzesUseCase } from './use-cases/list-teacher-quizzes.js';
import { RetryQuizGenerationUseCase } from './use-cases/retry-quiz-generation.js';
import { SubmitQuizAttemptUseCase } from './use-cases/submit-quiz-attempt.js';

@Module({
  imports: [AuthModule, ClaudeModule, FilesModule],
  controllers: [QuizController],
  providers: [
    QuizDao,
    QuizGenerationService,
    ListStudentQuizzesUseCase,
    ListTeacherQuizzesUseCase,
    GetQuizDetailsUseCase,
    SubmitQuizAttemptUseCase,
    RetryQuizGenerationUseCase,
  ],
  exports: [QuizGenerationService],
})
export class QuizModule {}
