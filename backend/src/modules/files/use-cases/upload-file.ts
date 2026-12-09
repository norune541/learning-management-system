import { Injectable } from '@nestjs/common';
import { env } from '../../../config/env.js';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.js';
import type { FileMetadataDto, UploadedFilePayload } from '../dto/file.dto.js';
import { FileStorageService } from '../file-storage.service.js';
import { validateUploadedFile } from '../file-validation.js';
import { FilesDao } from '../files.dao.js';

@Injectable()
export class UploadFileUseCase {
  constructor(
    private readonly filesDao: FilesDao,
    private readonly storage: FileStorageService,
  ) {}

  async execute(
    user: AuthenticatedUser,
    file: UploadedFilePayload | undefined,
  ): Promise<FileMetadataDto> {
    const validated = validateUploadedFile(file, env.MAX_FILE_SIZE_BYTES);
    const storageKey = await this.storage.save(
      validated.buffer,
      validated.extension,
    );

    try {
      const saved = await this.filesDao.createFile({
        uploaderId: user.userId,
        storageKey,
        originalName: validated.originalName,
        mimeType: validated.mimeType,
        sizeBytes: validated.sizeBytes,
        sha256: validated.sha256,
      });

      return {
        id: saved.id,
        originalName: saved.originalName,
        mimeType: saved.mimeType,
        sizeBytes: saved.sizeBytes,
        createdAt: saved.createdAt,
      };
    } catch (error) {
      await this.storage.delete(storageKey);
      throw error;
    }
  }
}
