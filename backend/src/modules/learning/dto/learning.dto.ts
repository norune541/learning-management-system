import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type { CourseSlugDto } from '@ktech/shared';
import { FileAttachmentDto } from '../../files/dto/file.dto.js';

const COURSE_SLUGS: CourseSlugDto[] = [
  'ECOLOGY',
  'ENTREPRENEURSHIP',
  'ARDUINO',
  'JOURNALISM',
];

export class CreateLessonRequestDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  courseId!: string;

  @ApiProperty({ example: 'Урок 2. Датчик освещённости', maxLength: 160 })
  title!: string;

  @ApiProperty({
    example: 'Учимся читать показания фоторезистора и включать ночник.',
    maxLength: 2000,
  })
  summary!: string;

  @ApiPropertyOptional({ example: 2, minimum: 1, maximum: 1000, default: 1 })
  orderIndex?: number;

  @ApiPropertyOptional({ example: true, default: false })
  publish?: boolean;
}

export class UpdateLessonRequestDto {
  @ApiPropertyOptional({ example: 'Урок 2. Датчик освещённости', maxLength: 160 })
  title?: string;

  @ApiPropertyOptional({
    example: 'Учимся читать показания фоторезистора и включать ночник.',
    maxLength: 2000,
  })
  summary?: string;

  @ApiPropertyOptional({ example: 2, minimum: 1, maximum: 1000 })
  orderIndex?: number;

  @ApiPropertyOptional({ example: true })
  publish?: boolean;
}

export class CourseGroupDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  id!: string;

  @ApiProperty({ example: 'Лаборатория 1 (7–9 лет)' })
  name!: string;
}

export class CreateMaterialRequestDto {
  @ApiProperty({ example: 'Схема подключения фоторезистора', maxLength: 160 })
  title!: string;

  @ApiProperty({
    example: 'Подключи делитель напряжения к аналоговому пину A0.',
    maxLength: 20000,
  })
  content!: string;

  @ApiPropertyOptional({
    example: '550e8400-e29b-41d4-a716-446655440000',
    format: 'uuid',
  })
  fileId?: string;

  @ApiPropertyOptional({ example: true, default: false })
  publish?: boolean;
}

export class UpdateMaterialRequestDto {
  @ApiPropertyOptional({ example: 'Обновлённая схема', maxLength: 160 })
  title?: string;

  @ApiPropertyOptional({
    example: 'Уточнённый текст памятки по подключению.',
    maxLength: 20000,
  })
  content?: string;

  @ApiPropertyOptional({
    type: String,
    example: '550e8400-e29b-41d4-a716-446655440000',
    format: 'uuid',
    nullable: true,
  })
  fileId?: string | null;

  @ApiPropertyOptional({ example: true })
  publish?: boolean;
}

export class CourseSummaryDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  id!: string;

  @ApiProperty({ enum: COURSE_SLUGS, example: 'ARDUINO' })
  slug!: CourseSlugDto;

  @ApiProperty({ example: 'Arduino' })
  title!: string;

  @ApiProperty({
    example: 'Схемы, датчики и первые умные устройства своими руками.',
  })
  description!: string;

  @ApiProperty({ example: '#E3E8FF' })
  accentColor!: string;

  @ApiProperty({ example: 'cpu' })
  iconName!: string;

  @ApiProperty({ example: 3 })
  lessonsCount!: number;
}

export class LessonSummaryDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  id!: string;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  courseId!: string;

  @ApiProperty({ example: 'Урок 1. Светофор на светодиодах' })
  title!: string;

  @ApiProperty({
    example: 'Собираем схему с тремя светодиодами и учимся управлять пинами.',
  })
  summary!: string;

  @ApiProperty({ example: 1 })
  orderIndex!: number;

  @ApiProperty({
    type: Date,
    example: '2026-12-01T10:00:00.000Z',
    format: 'date-time',
    nullable: true,
  })
  publishedAt!: Date | null;
}

export class MaterialDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  id!: string;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  lessonId!: string;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  ownerId!: string;

  @ApiProperty({
    type: String,
    example: '550e8400-e29b-41d4-a716-446655440000',
    format: 'uuid',
    nullable: true,
  })
  fileId!: string | null;

  @ApiProperty({ type: FileAttachmentDto, nullable: true })
  file!: FileAttachmentDto | null;

  @ApiProperty({ example: 'Памятка по подключению резистора' })
  title!: string;

  @ApiProperty({
    example: 'Подключай длинную ножку светодиода через резистор 220 Ом.',
  })
  content!: string;

  @ApiProperty({
    type: Date,
    example: '2026-12-01T10:00:00.000Z',
    format: 'date-time',
    nullable: true,
  })
  publishedAt!: Date | null;

  @ApiProperty({ example: '2026-12-01T10:00:00.000Z', format: 'date-time' })
  createdAt!: Date;

  @ApiProperty({ example: '2026-12-01T10:00:00.000Z', format: 'date-time' })
  updatedAt!: Date;
}

export class LessonAssignmentSummaryDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  id!: string;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  groupId!: string;

  @ApiProperty({ example: 'Опиши порядок мигания светофора' })
  title!: string;

  @ApiProperty({
    example: 'Напиши шаги программы для зелёного, жёлтого и красного сигналов.',
  })
  description!: string;

  @ApiProperty({
    type: Date,
    example: '2026-12-08T18:00:00.000Z',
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
}

export class LessonDetailsDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  id!: string;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  courseId!: string;

  @ApiProperty({ example: 'Arduino' })
  courseTitle!: string;

  @ApiProperty({ example: 'Урок 1. Светофор на светодиодах' })
  title!: string;

  @ApiProperty({
    example: 'Собираем схему с тремя светодиодами и учимся управлять пинами.',
  })
  summary!: string;

  @ApiProperty({ example: 1 })
  orderIndex!: number;

  @ApiProperty({
    type: Date,
    example: '2026-12-01T10:00:00.000Z',
    format: 'date-time',
    nullable: true,
  })
  publishedAt!: Date | null;

  @ApiProperty({ type: [MaterialDto] })
  materials!: MaterialDto[];

  @ApiProperty({ type: [LessonAssignmentSummaryDto] })
  assignments!: LessonAssignmentSummaryDto[];
}
