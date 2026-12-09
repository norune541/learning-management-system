import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type {
  CourseSlugDto,
  ReviewDecisionDto,
  SubmissionStatusDto,
} from '@ktech/shared';
import { FileAttachmentDto } from '../../files/dto/file.dto.js';

const SUBMISSION_STATUSES: SubmissionStatusDto[] = [
  'SUBMITTED',
  'APPROVED',
  'REVISION_REQUIRED',
];

const REVIEW_DECISIONS: ReviewDecisionDto[] = [
  'APPROVED',
  'REVISION_REQUIRED',
];

const COURSE_SLUGS: CourseSlugDto[] = [
  'ECOLOGY',
  'ENTREPRENEURSHIP',
  'ARDUINO',
  'JOURNALISM',
];

export class CreateAssignmentRequestDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  lessonId!: string;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  groupId!: string;

  @ApiProperty({ example: 'Опиши алгоритм работы светофора', maxLength: 160 })
  title!: string;

  @ApiProperty({
    example: 'Укажи, какие пины подключаются и сколько горит каждый цвет.',
    maxLength: 10000,
  })
  description!: string;

  @ApiPropertyOptional({
    example: '2026-12-15T18:00:00.000Z',
    format: 'date-time',
  })
  dueAt?: string;

  @ApiPropertyOptional({ example: true, default: true })
  publish?: boolean;
}

export class UpdateAssignmentRequestDto {
  @ApiPropertyOptional({
    example: 'Опиши алгоритм работы светофора',
    maxLength: 160,
  })
  title?: string;

  @ApiPropertyOptional({
    example: 'Укажи, какие пины подключаются и сколько горит каждый цвет.',
    maxLength: 10000,
  })
  description?: string;

  @ApiPropertyOptional({
    type: String,
    example: '2026-12-15T18:00:00.000Z',
    format: 'date-time',
    nullable: true,
  })
  dueAt?: string | null;

  @ApiPropertyOptional({ example: true })
  publish?: boolean;
}

export class CreateSubmissionRequestDto {
  @ApiPropertyOptional({
    example: 'Зелёный горит 5 секунд, жёлтый 2 секунды, красный 5 секунд.',
    maxLength: 20000,
    default: '',
  })
  answerText?: string;

  @ApiPropertyOptional({
    example: '550e8400-e29b-41d4-a716-446655440000',
    format: 'uuid',
  })
  fileId?: string;
}

export class CreateReviewRequestDto {
  @ApiProperty({ enum: REVIEW_DECISIONS, example: 'APPROVED' })
  decision!: ReviewDecisionDto;

  @ApiProperty({
    example: 'Отличная логика! Попробуй ещё добавить мигающий зелёный.',
    maxLength: 4000,
  })
  comment!: string;
}

export class SubmissionReviewDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  id!: string;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  teacherId!: string;

  @ApiProperty({ enum: REVIEW_DECISIONS, example: 'APPROVED' })
  decision!: ReviewDecisionDto;

  @ApiProperty({ example: 'Отличная работа!' })
  comment!: string;

  @ApiProperty({ example: '2026-12-02T12:00:00.000Z', format: 'date-time' })
  reviewedAt!: Date;
}

export class SubmissionDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  id!: string;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  assignmentId!: string;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  studentId!: string;

  @ApiProperty({ example: 'alisa.student' })
  studentLogin!: string;

  @ApiProperty({ type: String, example: 'Алиса', nullable: true })
  studentFirstName!: string | null;

  @ApiProperty({ type: String, example: 'Иванова', nullable: true })
  studentLastName!: string | null;

  @ApiProperty({ example: 1 })
  version!: number;

  @ApiProperty({ enum: SUBMISSION_STATUSES, example: 'SUBMITTED' })
  status!: SubmissionStatusDto;

  @ApiProperty({ example: 'Мой ответ на задание...' })
  answerText!: string;

  @ApiProperty({
    type: String,
    example: '550e8400-e29b-41d4-a716-446655440000',
    format: 'uuid',
    nullable: true,
  })
  fileId!: string | null;

  @ApiProperty({ type: FileAttachmentDto, nullable: true })
  file!: FileAttachmentDto | null;

  @ApiProperty({ example: '2026-12-01T15:30:00.000Z', format: 'date-time' })
  submittedAt!: Date;

  @ApiProperty({ type: SubmissionReviewDto, nullable: true })
  review!: SubmissionReviewDto | null;
}

export class AssignmentListItemDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  id!: string;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  lessonId!: string;

  @ApiProperty({ example: 'Урок 1. Светофор на светодиодах' })
  lessonTitle!: string;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  courseId!: string;

  @ApiProperty({ enum: COURSE_SLUGS, example: 'ARDUINO' })
  courseSlug!: CourseSlugDto;

  @ApiProperty({ example: 'Arduino' })
  courseTitle!: string;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  groupId!: string;

  @ApiProperty({ example: 'Лаборатория 1 (7–9 лет)' })
  groupName!: string;

  @ApiProperty({ example: 'Опиши порядок мигания светофора' })
  title!: string;

  @ApiProperty({
    example: 'Напиши шаги программы для трёх светодиодов.',
  })
  description!: string;

  @ApiProperty({
    type: Date,
    example: '2026-12-15T18:00:00.000Z',
    format: 'date-time',
    nullable: true,
  })
  dueAt!: Date | null;

  @ApiProperty({
    type: Date,
    example: '2026-12-01T10:00:00.000Z',
    format: 'date-time',
    nullable: true,
  })
  publishedAt!: Date | null;

  @ApiProperty({
    type: String,
    enum: ['NOT_SUBMITTED', ...SUBMISSION_STATUSES],
    example: 'NOT_SUBMITTED',
  })
  currentStatus!: 'NOT_SUBMITTED' | SubmissionStatusDto;

  @ApiProperty({ type: Number, example: 1, nullable: true })
  latestVersion!: number | null;
}

export class AssignmentDetailsDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  id!: string;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  lessonId!: string;

  @ApiProperty({ example: 'Урок 1. Светофор на светодиодах' })
  lessonTitle!: string;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  courseId!: string;

  @ApiProperty({ example: 'Arduino' })
  courseTitle!: string;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  groupId!: string;

  @ApiProperty({ example: 'Лаборатория 1 (7–9 лет)' })
  groupName!: string;

  @ApiProperty({ example: 'Опиши порядок мигания светофора' })
  title!: string;

  @ApiProperty({ example: 'Напиши шаги программы для трёх светодиодов.' })
  description!: string;

  @ApiProperty({
    type: Date,
    example: '2026-12-15T18:00:00.000Z',
    format: 'date-time',
    nullable: true,
  })
  dueAt!: Date | null;

  @ApiProperty({
    type: Date,
    example: '2026-12-01T10:00:00.000Z',
    format: 'date-time',
    nullable: true,
  })
  publishedAt!: Date | null;

  @ApiProperty({ type: [SubmissionDto] })
  submissions!: SubmissionDto[];
}

export class TeacherReviewQueueItemDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  submissionId!: string;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  assignmentId!: string;

  @ApiProperty({ example: 'Опиши порядок мигания светофора' })
  assignmentTitle!: string;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  lessonId!: string;

  @ApiProperty({ example: 'Урок 1. Светофор на светодиодах' })
  lessonTitle!: string;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  courseId!: string;

  @ApiProperty({ example: 'Arduino' })
  courseTitle!: string;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  groupId!: string;

  @ApiProperty({ example: 'Лаборатория 1 (7–9 лет)' })
  groupName!: string;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  studentId!: string;

  @ApiProperty({ example: 'alisa.student' })
  studentLogin!: string;

  @ApiProperty({ type: String, example: 'Алиса', nullable: true })
  studentFirstName!: string | null;

  @ApiProperty({ type: String, example: 'Иванова', nullable: true })
  studentLastName!: string | null;

  @ApiProperty({ example: 1 })
  version!: number;

  @ApiProperty({ enum: SUBMISSION_STATUSES, example: 'SUBMITTED' })
  status!: SubmissionStatusDto;

  @ApiProperty({ example: 'Мой ответ на задание...' })
  answerText!: string;

  @ApiProperty({
    type: String,
    example: '550e8400-e29b-41d4-a716-446655440000',
    format: 'uuid',
    nullable: true,
  })
  fileId!: string | null;

  @ApiProperty({ type: FileAttachmentDto, nullable: true })
  file!: FileAttachmentDto | null;

  @ApiProperty({ example: '2026-12-01T15:30:00.000Z', format: 'date-time' })
  submittedAt!: Date;

  @ApiProperty({ type: SubmissionReviewDto, nullable: true })
  review!: SubmissionReviewDto | null;
}
