import { ApiProperty } from '@nestjs/swagger';

export type UploadedFilePayload = {
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
};

export class FileAttachmentDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000', format: 'uuid' })
  id!: string;

  @ApiProperty({ example: 'svetofor.ino' })
  originalName!: string;

  @ApiProperty({ example: 'text/plain' })
  mimeType!: string;

  @ApiProperty({ example: 1024 })
  sizeBytes!: number;
}

export class FileMetadataDto extends FileAttachmentDto {
  @ApiProperty({ example: '2026-12-09T12:00:00.000Z', format: 'date-time' })
  createdAt!: Date;
}
