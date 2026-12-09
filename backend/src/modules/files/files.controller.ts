import {
  Controller,
  Get,
  Header,
  Param,
  Post,
  StreamableFile,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiPayloadTooLargeResponse,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';

import { CurrentUser } from '../../common/auth/current-user.decorator.js';
import { Roles } from '../../common/auth/roles.decorator.js';
import { RolesGuard } from '../../common/auth/roles.guard.js';
import { uuidParamSchema } from '../../common/schemas/uuid-param.schema.js';
import type { AuthenticatedUser } from '../../common/types/authenticated-user.js';
import { env } from '../../config/env.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { FileMetadataDto, type UploadedFilePayload } from './dto/file.dto.js';
import { DownloadFileUseCase } from './use-cases/download-file.js';
import { UploadFileUseCase } from './use-cases/upload-file.js';

function toAsciiFallback(name: string): string {
  return [...name]
    .map((char) => {
      const code = char.charCodeAt(0);
      if (code >= 32 && code <= 126 && char !== '"' && char !== '\\') {
        return char;
      }
      return '_';
    })
    .join('');
}

@ApiTags('files')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Missing or invalid bearer token' })
@ApiForbiddenResponse({ description: 'Insufficient role or file access' })
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('files')
export class FilesController {
  constructor(
    private readonly uploadFileUseCase: UploadFileUseCase,
    private readonly downloadFileUseCase: DownloadFileUseCase,
  ) {}

  @Post('upload')
  @Roles('STUDENT', 'TEACHER')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: env.MAX_FILE_SIZE_BYTES },
    }),
  )
  @ApiOperation({
    summary:
      'Upload a private attachment (PDF, DOCX, PNG, JPEG, TXT, INO up to 20 MB)',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: {
        file: { type: 'string', format: 'binary' },
      },
    },
  })
  @ApiCreatedResponse({ type: FileMetadataDto })
  @ApiBadRequestResponse({
    description: 'Missing file, empty file, or unsupported file format',
  })
  @ApiPayloadTooLargeResponse({
    description: 'Uploaded file exceeds maximum allowed size',
  })
  uploadFile(
    @CurrentUser() user: AuthenticatedUser,
    @UploadedFile() file: UploadedFilePayload | undefined,
  ) {
    return this.uploadFileUseCase.execute(user, file);
  }

  @Get(':fileId/download')
  @Roles('STUDENT', 'TEACHER', 'PARENT')
  @Header('X-Content-Type-Options', 'nosniff')
  @Header('Cache-Control', 'private, no-store')
  @ApiOperation({
    summary: 'Download a private attachment after server-side access checks',
  })
  @ApiParam({ name: 'fileId', format: 'uuid' })
  @ApiOkResponse({
    description: 'Binary file stream',
    schema: { type: 'string', format: 'binary' },
  })
  @ApiBadRequestResponse({ description: 'Invalid fileId UUID' })
  @ApiNotFoundResponse({ description: 'File not found' })
  async downloadFile(
    @CurrentUser() user: AuthenticatedUser,
    @Param('fileId', { schema: uuidParamSchema }) fileId: string,
  ): Promise<StreamableFile> {
    const file = await this.downloadFileUseCase.execute(user, fileId);
    const asciiName = toAsciiFallback(file.originalName);
    const encodedName = encodeURIComponent(file.originalName);

    return new StreamableFile(file.stream, {
      type: file.mimeType,
      length: file.sizeBytes,
      disposition: `attachment; filename="${asciiName}"; filename*=UTF-8''${encodedName}`,
    });
  }
}
