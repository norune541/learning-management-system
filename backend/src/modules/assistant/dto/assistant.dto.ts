import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type {
  AssistantTypeDto,
  ChatMessageSenderDto,
  ChatStatusDto,
} from '@ktech/shared';

const ASSISTANT_TYPES: AssistantTypeDto[] = ['DIANA', 'IKSIK'];
const CHAT_STATUSES: ChatStatusDto[] = ['ACTIVE', 'CLOSED'];
const MESSAGE_SENDERS: ChatMessageSenderDto[] = ['STUDENT', 'ASSISTANT'];

export class AssistantInfoDto {
  @ApiProperty({ enum: ASSISTANT_TYPES, example: 'DIANA' })
  id!: AssistantTypeDto;

  @ApiProperty({ example: 'Диана' })
  name!: string;

  @ApiProperty({ example: 'Объяснение тем, проектное мышление и идеи' })
  specialty!: string;

  @ApiProperty({
    example:
      'Помогает разобраться в экологии, предпринимательстве, журналистике и придумать шаги для своего проекта.',
  })
  description!: string;

  @ApiProperty({
    example:
      'Это ИИ-помощник. Я помогаю подсказками, а точные ответы и проверку работы всегда делает учитель.',
  })
  aiNotice!: string;
}

export class CreateChatRequestDto {
  @ApiProperty({ enum: ASSISTANT_TYPES, example: 'IKSIK' })
  assistant!: AssistantTypeDto;

  @ApiPropertyOptional({
    example: '550e8400-e29b-41d4-a716-446655440000',
    format: 'uuid',
  })
  courseId?: string;

  @ApiPropertyOptional({
    example: '550e8400-e29b-41d4-a716-446655440000',
    format: 'uuid',
  })
  lessonId?: string;

  @ApiPropertyOptional({
    example: 'Вопрос по светодиодам',
    maxLength: 120,
  })
  title?: string;
}

export class SendChatMessageRequestDto {
  @ApiProperty({
    example: 'Не понимаю, зачем нужен резистор перед светодиодом?',
    maxLength: 2000,
  })
  text!: string;
}

export class ChatMessageDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  id!: string;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  chatId!: string;

  @ApiProperty({ enum: MESSAGE_SENDERS, example: 'STUDENT' })
  sender!: ChatMessageSenderDto;

  @ApiProperty({
    example: 'Не понимаю, зачем нужен резистор перед светодиодом?',
  })
  text!: string;

  @ApiProperty({
    type: Date,
    example: '2026-12-09T10:15:00.000Z',
    format: 'date-time',
  })
  createdAt!: Date;
}

export class ChatSummaryDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  id!: string;

  @ApiProperty({ enum: ASSISTANT_TYPES, example: 'IKSIK' })
  assistant!: AssistantTypeDto;

  @ApiProperty({ enum: CHAT_STATUSES, example: 'ACTIVE' })
  status!: ChatStatusDto;

  @ApiProperty({ example: 'Вопрос по светодиодам' })
  title!: string;

  @ApiProperty({
    type: String,
    example: '550e8400-e29b-41d4-a716-446655440000',
    format: 'uuid',
    nullable: true,
  })
  courseId!: string | null;

  @ApiProperty({
    type: String,
    example: 'Arduino',
    nullable: true,
  })
  courseTitle!: string | null;

  @ApiProperty({
    type: String,
    example: '550e8400-e29b-41d4-a716-446655440000',
    format: 'uuid',
    nullable: true,
  })
  lessonId!: string | null;

  @ApiProperty({
    type: String,
    example: 'Урок 1. Светофор на светодиодах',
    nullable: true,
  })
  lessonTitle!: string | null;

  @ApiProperty({
    type: Date,
    example: '2026-12-09T10:15:00.000Z',
    format: 'date-time',
  })
  createdAt!: Date;

  @ApiProperty({
    type: Date,
    example: '2026-12-09T10:16:00.000Z',
    format: 'date-time',
  })
  updatedAt!: Date;

  @ApiProperty({
    type: Date,
    example: null,
    format: 'date-time',
    nullable: true,
  })
  closedAt!: Date | null;
}

export class ChatDetailsDto extends ChatSummaryDto {
  @ApiProperty({ type: [ChatMessageDto] })
  messages!: ChatMessageDto[];
}

export class SendChatMessageResponseDto {
  @ApiProperty({ type: ChatMessageDto })
  studentMessage!: ChatMessageDto;

  @ApiProperty({ type: ChatMessageDto })
  assistantMessage!: ChatMessageDto;

  @ApiProperty({
    example: false,
    description: 'True when the request was answered by a local safety guardrail',
  })
  safetyBlocked!: boolean;
}
