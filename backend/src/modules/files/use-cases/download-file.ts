import {
  ForbiddenException,
  Injectable,
  NotFoundException,
  Optional,
} from '@nestjs/common';
import type { ReadStream } from 'node:fs';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.js';
import { AuditService } from '../../audit/audit.service.js';
import { FileStorageService } from '../file-storage.service.js';
import { FilesDao } from '../files.dao.js';

export type DownloadedFileResult = {
  stream: ReadStream;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
};

@Injectable()
export class DownloadFileUseCase {
  constructor(
    private readonly filesDao: FilesDao,
    private readonly storage: FileStorageService,
    @Optional() private readonly audit?: AuditService,
  ) {}

  async execute(
    user: AuthenticatedUser,
    fileId: string,
  ): Promise<DownloadedFileResult> {
    const file = await this.filesDao.findFileById(fileId);
    if (!file) {
      throw new NotFoundException('File not found');
    }

    try {
      await this.assertCanAccess(user, file);
    } catch (error) {
      if (error instanceof ForbiddenException) {
        void this.audit?.log({
          actorId: user.userId,
          action: 'FILE_DOWNLOAD',
          entityType: 'StoredFile',
          entityId: fileId,
          outcome: 'DENIED',
        });
      }
      throw error;
    }

    const stream = await this.storage.openReadStream(file.storageKey);
    void this.audit?.log({
      actorId: user.userId,
      action: 'FILE_DOWNLOAD',
      entityType: 'StoredFile',
      entityId: fileId,
    });
    return {
      stream,
      originalName: file.originalName,
      mimeType: file.mimeType,
      sizeBytes: file.sizeBytes,
    };
  }

  private async assertCanAccess(
    user: AuthenticatedUser,
    file: NonNullable<Awaited<ReturnType<FilesDao['findFileById']>>>,
  ): Promise<void> {
    if (file.uploaderId === user.userId) {
      return;
    }

    if (file.material) {
      if (user.role === 'TEACHER') {
        const assignment = await this.filesDao.findTeacherAssignment(
          user.userId,
          file.material.lesson.courseId,
        );
        if (assignment) {
          return;
        }
      } else if (user.role === 'STUDENT') {
        if (file.material.publishedAt && file.material.lesson.publishedAt) {
          const groupIds = await this.filesDao.findStudentGroupIds(user.userId);
          const courseIds =
            await this.filesDao.findCourseIdsForGroups(groupIds);
          if (courseIds.includes(file.material.lesson.courseId)) {
            return;
          }
        }
      }

      throw new ForbiddenException('You do not have access to this file');
    }

    if (file.submission) {
      if (user.role === 'STUDENT') {
        if (file.submission.studentId === user.userId) {
          return;
        }
      } else if (user.role === 'TEACHER') {
        const assignment = await this.filesDao.findTeacherAssignment(
          user.userId,
          file.submission.assignment.lesson.courseId,
          file.submission.assignment.groupId,
        );
        if (assignment) {
          return;
        }
      }

      throw new ForbiddenException('You do not have access to this file');
    }

    throw new ForbiddenException('You do not have access to this file');
  }
}
