import { ApiProperty } from '@nestjs/swagger';
import type {
  CourseSlugDto,
  QuizStatusDto,
  SubmissionStatusDto,
} from '@ktech/shared';

const COURSE_SLUGS: CourseSlugDto[] = [
  'ECOLOGY',
  'ENTREPRENEURSHIP',
  'ARDUINO',
  'JOURNALISM',
];

const ASSIGNMENT_PROGRESS_STATUSES: Array<
  'NOT_SUBMITTED' | SubmissionStatusDto
> = ['NOT_SUBMITTED', 'SUBMITTED', 'APPROVED', 'REVISION_REQUIRED'];

const QUIZ_STATUSES: QuizStatusDto[] = ['GENERATING', 'READY', 'FAILED'];
const QUIZ_ATTEMPT_STATUSES = ['COMPLETED', 'NOT_COMPLETED'] as const;

export class ParentChildDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  studentId!: string;

  @ApiProperty({ example: 'alisa.student' })
  login!: string;

  @ApiProperty({ type: String, example: 'Алиса', nullable: true })
  firstName!: string | null;

  @ApiProperty({ type: String, example: 'Иванова', nullable: true })
  lastName!: string | null;

  @ApiProperty({ type: [String], example: ['Лаборатория 1 (7–9 лет)'] })
  groups!: string[];
}

export class ParentProgressSummaryDto {
  @ApiProperty({ example: 4 })
  assignedCount!: number;

  @ApiProperty({ example: 3 })
  submittedCount!: number;

  @ApiProperty({ example: 2 })
  approvedCount!: number;

  @ApiProperty({ example: 1 })
  pendingReviewCount!: number;

  @ApiProperty({ example: 0 })
  revisionRequiredCount!: number;

  @ApiProperty({ example: 1 })
  notSubmittedCount!: number;

  @ApiProperty({ example: 2 })
  incompleteCount!: number;

  @ApiProperty({
    type: Number,
    example: 50,
    nullable: true,
    description:
      'Percentage of approved assignments over assigned; null when assignedCount is 0 (display as "Нет данных")',
  })
  completionPercent!: number | null;
}

export class ParentCourseProgressDto extends ParentProgressSummaryDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  courseId!: string;

  @ApiProperty({ enum: COURSE_SLUGS, example: 'ARDUINO' })
  courseSlug!: CourseSlugDto;

  @ApiProperty({ example: 'Arduino' })
  courseTitle!: string;
}

export class ParentAssignmentStatusDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  assignmentId!: string;

  @ApiProperty({ example: 'Опиши порядок мигания светофора' })
  assignmentTitle!: string;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  courseId!: string;

  @ApiProperty({ example: 'Arduino' })
  courseTitle!: string;

  @ApiProperty({ example: 'Урок 1. Светофор на светодиодах' })
  lessonTitle!: string;

  @ApiProperty({ enum: ASSIGNMENT_PROGRESS_STATUSES, example: 'APPROVED' })
  status!: 'NOT_SUBMITTED' | SubmissionStatusDto;

  @ApiProperty({ type: Number, example: 2, nullable: true })
  latestVersion!: number | null;

  @ApiProperty({
    type: Date,
    example: '2026-12-01T15:30:00.000Z',
    format: 'date-time',
    nullable: true,
  })
  latestSubmittedAt!: Date | null;

  @ApiProperty({
    type: Date,
    example: '2026-12-02T12:00:00.000Z',
    format: 'date-time',
    nullable: true,
  })
  latestReviewedAt!: Date | null;
}

export class ParentProgressDynamicsPointDto {
  @ApiProperty({ example: '2026-W49' })
  periodKey!: string;

  @ApiProperty({
    type: Date,
    example: '2026-11-30T00:00:00.000Z',
    format: 'date-time',
  })
  periodStart!: Date;

  @ApiProperty({
    type: Date,
    example: '2026-12-06T23:59:59.999Z',
    format: 'date-time',
  })
  periodEnd!: Date;

  @ApiProperty({ example: 2 })
  approvedInPeriodCount!: number;

  @ApiProperty({ example: 4 })
  assignedCumulativeCount!: number;

  @ApiProperty({ example: 3 })
  approvedCumulativeCount!: number;

  @ApiProperty({
    type: Number,
    example: 75,
    nullable: true,
    description:
      'Cumulative completion percentage as of periodEnd; null when assignedCumulativeCount is 0',
  })
  completionPercent!: number | null;
}

export class ParentChildProgressResponseDto {
  @ApiProperty({ type: ParentChildDto })
  child!: ParentChildDto;

  @ApiProperty({ type: ParentProgressSummaryDto })
  summary!: ParentProgressSummaryDto;

  @ApiProperty({ type: [ParentCourseProgressDto] })
  byCourse!: ParentCourseProgressDto[];

  @ApiProperty({ type: [ParentAssignmentStatusDto] })
  assignments!: ParentAssignmentStatusDto[];

  @ApiProperty({ type: [ParentProgressDynamicsPointDto] })
  dynamics!: ParentProgressDynamicsPointDto[];

  @ApiProperty({ type: () => ParentQuizSummaryDto })
  quizSummary!: ParentQuizSummaryDto;

  @ApiProperty({ type: () => [ParentQuizItemDto] })
  quizzes!: ParentQuizItemDto[];
}

export class ParentQuizSummaryDto {
  @ApiProperty({ example: 3 })
  totalQuizzes!: number;

  @ApiProperty({ example: 2 })
  completedQuizzes!: number;

  @ApiProperty({ example: 1 })
  notCompletedQuizzes!: number;

  @ApiProperty({ example: 7 })
  correctAnswersCount!: number;

  @ApiProperty({ example: 8 })
  totalQuestionsCount!: number;

  @ApiProperty({
    type: Number,
    example: 88,
    nullable: true,
    description:
      'Average correct answer percentage across completed quizzes; null when no quizzes are completed',
  })
  averageScorePercent!: number | null;
}

export class ParentQuizItemDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  quizId!: string;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  assignmentId!: string;

  @ApiProperty({ example: 'Опиши порядок мигания светофора' })
  assignmentTitle!: string;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  courseId!: string;

  @ApiProperty({ example: 'Arduino' })
  courseTitle!: string;

  @ApiProperty({ example: 1 })
  submissionVersion!: number;

  @ApiProperty({ enum: QUIZ_STATUSES, example: 'READY' })
  quizStatus!: QuizStatusDto;

  @ApiProperty({ example: 'Мини-тест по светодиодам' })
  quizTitle!: string;

  @ApiProperty({ enum: QUIZ_ATTEMPT_STATUSES, example: 'COMPLETED' })
  attemptStatus!: 'COMPLETED' | 'NOT_COMPLETED';

  @ApiProperty({ type: Number, example: 3, nullable: true })
  correctCount!: number | null;

  @ApiProperty({ example: 4 })
  totalQuestions!: number;

  @ApiProperty({ type: Number, example: 75, nullable: true })
  scorePercent!: number | null;

  @ApiProperty({
    type: Date,
    example: '2026-12-09T11:30:00.000Z',
    format: 'date-time',
    nullable: true,
  })
  completedAt!: Date | null;

  @ApiProperty({ example: 'Хорошая работа! Повтори работу резистора.' })
  recommendation!: string;
}
