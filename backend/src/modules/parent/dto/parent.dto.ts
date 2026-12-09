import { ApiProperty } from '@nestjs/swagger';
import type { CourseSlugDto, SubmissionStatusDto } from '@ktech/shared';

const COURSE_SLUGS: CourseSlugDto[] = [
  'ECOLOGY',
  'ENTREPRENEURSHIP',
  'ARDUINO',
  'JOURNALISM',
];

const ASSIGNMENT_PROGRESS_STATUSES: Array<
  'NOT_SUBMITTED' | SubmissionStatusDto
> = ['NOT_SUBMITTED', 'SUBMITTED', 'APPROVED', 'REVISION_REQUIRED'];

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

export class ParentChildProgressResponseDto {
  @ApiProperty({ type: ParentChildDto })
  child!: ParentChildDto;

  @ApiProperty({ type: ParentProgressSummaryDto })
  summary!: ParentProgressSummaryDto;

  @ApiProperty({ type: [ParentCourseProgressDto] })
  byCourse!: ParentCourseProgressDto[];

  @ApiProperty({ type: [ParentAssignmentStatusDto] })
  assignments!: ParentAssignmentStatusDto[];
}
