import { ApiProperty } from '@nestjs/swagger';
import type { CourseSlugDto, QuizStatusDto } from '@ktech/shared';

const COURSE_SLUGS: CourseSlugDto[] = [
  'ECOLOGY',
  'ENTREPRENEURSHIP',
  'ARDUINO',
  'JOURNALISM',
];
const QUIZ_STATUSES: QuizStatusDto[] = ['GENERATING', 'READY', 'FAILED'];

export class SubmitQuizAnswerItemDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  questionId!: string;

  @ApiProperty({ example: 0, minimum: 0, maximum: 9 })
  selectedIndex!: number;
}

export class SubmitQuizAttemptRequestDto {
  @ApiProperty({ type: [SubmitQuizAnswerItemDto] })
  answers!: SubmitQuizAnswerItemDto[];
}

export class QuizQuestionForStudentDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  id!: string;

  @ApiProperty({ example: 1 })
  orderIndex!: number;

  @ApiProperty({ example: 'Зачем нужен резистор перед светодиодом?' })
  prompt!: string;

  @ApiProperty({
    type: [String],
    example: [
      'Чтобы ограничить ток',
      'Чтобы увеличить напряжение',
      'Чтобы изменить цвет',
    ],
  })
  options!: string[];
}

export class QuizAttemptQuestionResultDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  questionId!: string;

  @ApiProperty({ example: 1 })
  orderIndex!: number;

  @ApiProperty({ example: 'Зачем нужен резистор перед светодиодом?' })
  prompt!: string;

  @ApiProperty({
    type: [String],
    example: [
      'Чтобы ограничить ток',
      'Чтобы увеличить напряжение',
      'Чтобы изменить цвет',
    ],
  })
  options!: string[];

  @ApiProperty({ example: 0 })
  selectedIndex!: number;

  @ApiProperty({ example: 0 })
  correctIndex!: number;

  @ApiProperty({ example: true })
  isCorrect!: boolean;

  @ApiProperty({
    example: 'Резистор ограничивает ток и защищает светодиод от перегорания.',
  })
  explanation!: string;
}

export class QuizAttemptDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  id!: string;

  @ApiProperty({ example: 3 })
  correctCount!: number;

  @ApiProperty({ example: 4 })
  totalQuestions!: number;

  @ApiProperty({ example: 75 })
  scorePercent!: number;

  @ApiProperty({
    example: 'Отличная работа! Повтори, как работает делитель напряжения.',
  })
  recommendation!: string;

  @ApiProperty({
    type: Date,
    example: '2026-12-09T11:30:00.000Z',
    format: 'date-time',
  })
  completedAt!: Date;

  @ApiProperty({ type: [QuizAttemptQuestionResultDto] })
  results!: QuizAttemptQuestionResultDto[];
}

export class QuizSummaryDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  id!: string;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  submissionId!: string;

  @ApiProperty({ example: 1 })
  submissionVersion!: number;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  assignmentId!: string;

  @ApiProperty({ example: 'Собери светофор на Arduino' })
  assignmentTitle!: string;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  courseId!: string;

  @ApiProperty({ enum: COURSE_SLUGS, example: 'ARDUINO' })
  courseSlug!: CourseSlugDto;

  @ApiProperty({ example: 'Arduino' })
  courseTitle!: string;

  @ApiProperty({ example: 'Урок 1. Светофор на светодиодах' })
  lessonTitle!: string;

  @ApiProperty({ enum: QUIZ_STATUSES, example: 'READY' })
  status!: QuizStatusDto;

  @ApiProperty({ example: 'Мини-тест по светодиодам' })
  title!: string;

  @ApiProperty({ example: 4 })
  questionsCount!: number;

  @ApiProperty({
    type: String,
    example: null,
    nullable: true,
  })
  errorMessage!: string | null;

  @ApiProperty({
    type: Date,
    example: '2026-12-09T11:25:00.000Z',
    format: 'date-time',
    nullable: true,
  })
  generatedAt!: Date | null;

  @ApiProperty({
    type: Number,
    example: 75,
    nullable: true,
  })
  latestScorePercent!: number | null;

  @ApiProperty({
    type: Date,
    example: '2026-12-09T11:30:00.000Z',
    format: 'date-time',
    nullable: true,
  })
  latestCompletedAt!: Date | null;
}

export class TeacherQuizSummaryDto extends QuizSummaryDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  studentId!: string;

  @ApiProperty({ example: 'alisa.student' })
  studentLogin!: string;

  @ApiProperty({ type: String, example: 'Алиса', nullable: true })
  studentFirstName!: string | null;

  @ApiProperty({ type: String, example: 'Иванова', nullable: true })
  studentLastName!: string | null;

  @ApiProperty({ example: 'Лаборатория 1 (7–9 лет)' })
  groupName!: string;
}

export class QuizDetailsDto extends QuizSummaryDto {
  @ApiProperty({
    example: 'Хорошо разобраны базовые подключения. Обрати внимание на номиналы резисторов.',
  })
  recommendation!: string;

  @ApiProperty({ type: [QuizQuestionForStudentDto] })
  questions!: QuizQuestionForStudentDto[];

  @ApiProperty({ type: QuizAttemptDto, nullable: true })
  latestAttempt!: QuizAttemptDto | null;
}
