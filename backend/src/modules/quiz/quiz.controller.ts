import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';

import {
  listQuizzesQuerySchema,
  submitQuizAttemptSchema,
  type ListQuizzesQueryDto,
  type SubmitQuizAttemptDto,
} from '@ktech/shared';

import { CurrentUser } from '../../common/auth/current-user.decorator.js';
import { Roles } from '../../common/auth/roles.decorator.js';
import { RolesGuard } from '../../common/auth/roles.guard.js';
import { uuidParamSchema } from '../../common/schemas/uuid-param.schema.js';
import type { AuthenticatedUser } from '../../common/types/authenticated-user.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import {
  QuizAttemptDto,
  QuizDetailsDto,
  QuizSummaryDto,
  SubmitQuizAttemptRequestDto,
  TeacherQuizSummaryDto,
} from './dto/quiz.dto.js';
import { GetQuizDetailsUseCase } from './use-cases/get-quiz-details.js';
import { ListStudentQuizzesUseCase } from './use-cases/list-student-quizzes.js';
import { ListTeacherQuizzesUseCase } from './use-cases/list-teacher-quizzes.js';
import { RetryQuizGenerationUseCase } from './use-cases/retry-quiz-generation.js';
import { SubmitQuizAttemptUseCase } from './use-cases/submit-quiz-attempt.js';

@ApiTags('quizzes')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Missing or invalid bearer token' })
@ApiForbiddenResponse({ description: 'Insufficient role or quiz access' })
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('quizzes')
export class QuizController {
  constructor(
    private readonly listStudentQuizzesUseCase: ListStudentQuizzesUseCase,
    private readonly listTeacherQuizzesUseCase: ListTeacherQuizzesUseCase,
    private readonly getQuizDetailsUseCase: GetQuizDetailsUseCase,
    private readonly submitQuizAttemptUseCase: SubmitQuizAttemptUseCase,
    private readonly retryQuizGenerationUseCase: RetryQuizGenerationUseCase,
  ) {}

  @Get()
  @Roles('STUDENT')
  @ApiOperation({
    summary: 'List homework AI quizzes for the authenticated student',
  })
  @ApiQuery({ name: 'courseId', required: false, format: 'uuid' })
  @ApiQuery({
    name: 'status',
    required: false,
    enum: ['GENERATING', 'READY', 'FAILED'],
  })
  @ApiOkResponse({ type: [QuizSummaryDto] })
  @ApiBadRequestResponse({ description: 'Invalid query filters' })
  listStudentQuizzes(
    @CurrentUser() user: AuthenticatedUser,
    @Query({ schema: listQuizzesQuerySchema }) query: ListQuizzesQueryDto,
  ) {
    return this.listStudentQuizzesUseCase.execute(user, query);
  }

  @Get('teacher')
  @Roles('TEACHER')
  @ApiOperation({
    summary: 'List homework AI quizzes for courses and groups assigned to the teacher',
  })
  @ApiQuery({ name: 'courseId', required: false, format: 'uuid' })
  @ApiQuery({
    name: 'status',
    required: false,
    enum: ['GENERATING', 'READY', 'FAILED'],
  })
  @ApiOkResponse({ type: [TeacherQuizSummaryDto] })
  @ApiBadRequestResponse({ description: 'Invalid query filters' })
  listTeacherQuizzes(
    @CurrentUser() user: AuthenticatedUser,
    @Query({ schema: listQuizzesQuerySchema }) query: ListQuizzesQueryDto,
  ) {
    return this.listTeacherQuizzesUseCase.execute(user, query);
  }

  @Get('submission/:submissionId')
  @Roles('STUDENT', 'TEACHER')
  @ApiOperation({
    summary: 'Get AI quiz details associated with a homework submission version',
  })
  @ApiParam({ name: 'submissionId', format: 'uuid' })
  @ApiOkResponse({ type: QuizDetailsDto })
  @ApiBadRequestResponse({ description: 'Invalid submissionId UUID' })
  @ApiNotFoundResponse({ description: 'Quiz not found' })
  getQuizBySubmission(
    @CurrentUser() user: AuthenticatedUser,
    @Param('submissionId', { schema: uuidParamSchema }) submissionId: string,
  ) {
    return this.getQuizDetailsUseCase.executeBySubmission(user, submissionId);
  }

  @Get(':quizId')
  @Roles('STUDENT', 'TEACHER')
  @ApiOperation({
    summary: 'Get AI quiz questions and latest attempt result',
  })
  @ApiParam({ name: 'quizId', format: 'uuid' })
  @ApiOkResponse({ type: QuizDetailsDto })
  @ApiBadRequestResponse({ description: 'Invalid quizId UUID' })
  @ApiNotFoundResponse({ description: 'Quiz not found' })
  getQuizDetails(
    @CurrentUser() user: AuthenticatedUser,
    @Param('quizId', { schema: uuidParamSchema }) quizId: string,
  ) {
    return this.getQuizDetailsUseCase.execute(user, quizId);
  }

  @Post(':quizId/attempts')
  @Roles('STUDENT')
  @ApiOperation({
    summary: 'Submit answers to a ready AI quiz and receive graded results',
  })
  @ApiParam({ name: 'quizId', format: 'uuid' })
  @ApiBody({ type: SubmitQuizAttemptRequestDto })
  @ApiCreatedResponse({ type: QuizAttemptDto })
  @ApiBadRequestResponse({ description: 'Invalid quizId or answers payload' })
  @ApiNotFoundResponse({ description: 'Quiz not found' })
  @ApiConflictResponse({ description: 'Quiz is not ready for attempts' })
  submitAttempt(
    @CurrentUser() user: AuthenticatedUser,
    @Param('quizId', { schema: uuidParamSchema }) quizId: string,
    @Body({ schema: submitQuizAttemptSchema }) body: SubmitQuizAttemptDto,
  ) {
    return this.submitQuizAttemptUseCase.execute(user, quizId, body);
  }

  @Post(':quizId/retry')
  @Roles('STUDENT', 'TEACHER')
  @ApiOperation({
    summary: 'Retry background generation for a failed AI quiz',
  })
  @ApiParam({ name: 'quizId', format: 'uuid' })
  @ApiCreatedResponse({ type: QuizDetailsDto })
  @ApiBadRequestResponse({ description: 'Invalid quizId UUID' })
  @ApiNotFoundResponse({ description: 'Quiz not found' })
  @ApiConflictResponse({ description: 'Retry is only available for FAILED quizzes' })
  retryGeneration(
    @CurrentUser() user: AuthenticatedUser,
    @Param('quizId', { schema: uuidParamSchema }) quizId: string,
  ) {
    return this.retryQuizGenerationUseCase.execute(user, quizId);
  }
}
