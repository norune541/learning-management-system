import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  Optional,
} from '@nestjs/common';
import type { SubmitQuizAttemptDto } from '@ktech/shared';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.js';
import { QuizStatus } from '../../../generated/prisma/enums.js';
import { AuditService } from '../../audit/audit.service.js';
import type { QuizAttemptDto } from '../dto/quiz.dto.js';
import { QuizDao } from '../quiz.dao.js';
import { toQuizAttemptDto, toStringArray } from './quiz-mapper.js';

function buildAttemptRecommendation(
  scorePercent: number,
  baseRecommendation: string,
): string {
  const prefix =
    scorePercent >= 80
      ? 'Отличный результат! Ты уверенно разобрался с темой.'
      : scorePercent >= 50
        ? 'Хорошая попытка! Посмотри пояснения к вопросам, где были ошибки.'
        : 'Ничего страшного — перечитай материалы урока и разбери пояснения ниже или спроси Диану/Иксика.';

  return baseRecommendation ? `${prefix} ${baseRecommendation}` : prefix;
}

@Injectable()
export class SubmitQuizAttemptUseCase {
  constructor(
    private readonly quizDao: QuizDao,
    @Optional() private readonly audit?: AuditService,
  ) {}

  async execute(
    user: AuthenticatedUser,
    quizId: string,
    input: SubmitQuizAttemptDto,
  ): Promise<QuizAttemptDto> {
    const quiz = await this.quizDao.findQuizDetailsById(quizId);
    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }
    if (quiz.submission.studentId !== user.userId) {
      throw new ForbiddenException('You do not have access to this quiz');
    }
    if (quiz.status !== QuizStatus.READY || quiz.questions.length === 0) {
      throw new ConflictException('Quiz is not ready for attempts');
    }

    const answerByQuestionId = new Map<string, number>();
    for (const answer of input.answers) {
      if (answerByQuestionId.has(answer.questionId)) {
        throw new BadRequestException(
          'Duplicate answer for the same question is not allowed',
        );
      }
      answerByQuestionId.set(answer.questionId, answer.selectedIndex);
    }

    if (answerByQuestionId.size !== quiz.questions.length) {
      throw new BadRequestException(
        'All quiz questions must be answered exactly once',
      );
    }

    let correctCount = 0;
    const normalizedAnswers: Array<{
      questionId: string;
      selectedIndex: number;
    }> = [];

    for (const question of quiz.questions) {
      const selectedIndex = answerByQuestionId.get(question.id);
      if (selectedIndex === undefined) {
        throw new BadRequestException(
          'Answers contain an unknown or missing questionId',
        );
      }
      const options = toStringArray(question.options);
      if (selectedIndex < 0 || selectedIndex >= options.length) {
        throw new BadRequestException(
          'selectedIndex is out of range for question options',
        );
      }
      if (selectedIndex === question.correctIndex) {
        correctCount += 1;
      }
      normalizedAnswers.push({ questionId: question.id, selectedIndex });
    }

    const totalQuestions = quiz.questions.length;
    const scorePercent = Math.round((correctCount / totalQuestions) * 100);
    const recommendation = buildAttemptRecommendation(
      scorePercent,
      quiz.recommendation,
    );

    const created = await this.quizDao.createAttempt({
      quizId: quiz.id,
      studentId: user.userId,
      answers: normalizedAnswers,
      correctCount,
      totalQuestions,
      scorePercent,
      recommendation,
    });

    void this.audit?.log({
      actorId: user.userId,
      action: 'QUIZ_ATTEMPT_SUBMITTED',
      entityType: 'Quiz',
      entityId: quiz.id,
      metadata: { scorePercent, correctCount, totalQuestions },
    });

    return toQuizAttemptDto(created, quiz.questions);
  }
}
