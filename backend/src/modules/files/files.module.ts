import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { FileStorageService } from './file-storage.service.js';
import { FilesController } from './files.controller.js';
import { FilesDao } from './files.dao.js';
import { DownloadFileUseCase } from './use-cases/download-file.js';
import { UploadFileUseCase } from './use-cases/upload-file.js';

@Module({
  imports: [AuthModule],
  controllers: [FilesController],
  providers: [
    FilesDao,
    FileStorageService,
    UploadFileUseCase,
    DownloadFileUseCase,
  ],
  exports: [FilesDao, FileStorageService],
})
export class FilesModule {}
