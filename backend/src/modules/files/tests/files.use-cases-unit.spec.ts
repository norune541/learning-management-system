import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
  PayloadTooLargeException,
} from '@nestjs/common';
import { Readable } from 'node:stream';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.js';
import { FileStorageService } from '../file-storage.service.js';
import { validateUploadedFile } from '../file-validation.js';
import { FilesDao } from '../files.dao.js';
import { DownloadFileUseCase } from '../use-cases/download-file.js';
import { UploadFileUseCase } from '../use-cases/upload-file.js';

describe('Files module', () => {
  const student: AuthenticatedUser = {
    userId: 'student-1',
    login: 'alisa.student',
    email: 'alisa@kidsintech.local',
    role: 'STUDENT',
  };

  const teacher: AuthenticatedUser = {
    userId: 'teacher-1',
    login: 'elena.teacher',
    email: 'elena@kidsintech.local',
    role: 'TEACHER',
  };

  const parent: AuthenticatedUser = {
    userId: 'parent-1',
    login: 'oleg.parent',
    email: 'oleg@kidsintech.local',
    role: 'PARENT',
  };

  describe('validateUploadedFile', () => {
    const maxBytes = 20 * 1024 * 1024;

    it('accepts valid PDF, DOCX, PNG, JPEG, TXT, and INO files and sanitizes name', () => {
      const pdf = validateUploadedFile(
        {
          originalname: '../../docs/lesson.pdf',
          mimetype: 'application/pdf',
          size: 9,
          buffer: Buffer.from('%PDF-1.7\n'),
        },
        maxBytes,
      );
      expect(pdf.originalName).toBe('lesson.pdf');
      expect(pdf.mimeType).toBe('application/pdf');

      const docx = validateUploadedFile(
        {
          originalname: 'task.docx',
          mimetype:
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          size: 4,
          buffer: Buffer.from([0x50, 0x4b, 0x03, 0x04]),
        },
        maxBytes,
      );
      expect(docx.extension).toBe('.docx');

      const png = validateUploadedFile(
        {
          originalname: 'scheme.png',
          mimetype: 'image/png',
          size: 8,
          buffer: Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
        },
        maxBytes,
      );
      expect(png.mimeType).toBe('image/png');

      const jpg = validateUploadedFile(
        {
          originalname: 'photo.jpg',
          mimetype: 'image/jpeg',
          size: 4,
          buffer: Buffer.from([0xff, 0xd8, 0xff, 0xe0]),
        },
        maxBytes,
      );
      expect(jpg.mimeType).toBe('image/jpeg');

      const txt = validateUploadedFile(
        {
          originalname: 'notes.txt',
          mimetype: 'text/plain; charset=utf-8',
          size: 5,
          buffer: Buffer.from('Hello'),
        },
        maxBytes,
      );
      expect(txt.mimeType).toBe('text/plain');

      const ino = validateUploadedFile(
        {
          originalname: 'sketch.ino',
          mimetype: 'application/octet-stream',
          size: 14,
          buffer: Buffer.from('void setup(){}'),
        },
        maxBytes,
      );
      expect(ino.mimeType).toBe('text/plain');
    });

    it('rejects empty, oversized, spoofed, and unsupported files', () => {
      expect(() => validateUploadedFile(undefined, maxBytes)).toThrow(
        BadRequestException,
      );

      expect(() =>
        validateUploadedFile(
          {
            originalname: 'empty.txt',
            mimetype: 'text/plain',
            size: 0,
            buffer: Buffer.alloc(0),
          },
          maxBytes,
        ),
      ).toThrow(BadRequestException);

      expect(() =>
        validateUploadedFile(
          {
            originalname: 'huge.txt',
            mimetype: 'text/plain',
            size: maxBytes + 1,
            buffer: Buffer.from('a'),
          },
          maxBytes,
        ),
      ).toThrow(PayloadTooLargeException);

      expect(() =>
        validateUploadedFile(
          {
            originalname: 'malware.exe',
            mimetype: 'application/octet-stream',
            size: 4,
            buffer: Buffer.from('MZ\x90\x00'),
          },
          maxBytes,
        ),
      ).toThrow(BadRequestException);

      expect(() =>
        validateUploadedFile(
          {
            originalname: 'fake.pdf',
            mimetype: 'application/pdf',
            size: 10,
            buffer: Buffer.from('not-a-pdf!'),
          },
          maxBytes,
        ),
      ).toThrow(BadRequestException);

      expect(() =>
        validateUploadedFile(
          {
            originalname: 'binary.ino',
            mimetype: 'text/plain',
            size: 4,
            buffer: Buffer.from([0x00, 0x01, 0x02, 0x03]),
          },
          maxBytes,
        ),
      ).toThrow(BadRequestException);
    });
  });

  describe('UploadFileUseCase & DownloadFileUseCase', () => {
    const daoMock = {
      createFile: vi.fn(),
      findFileById: vi.fn(),
      findStudentGroupIds: vi.fn(),
      findCourseIdsForGroups: vi.fn(),
      findTeacherAssignment: vi.fn(),
    };
    const storageMock = {
      save: vi.fn(),
      openReadStream: vi.fn(),
      delete: vi.fn(),
    };

    const uploadUseCase = new UploadFileUseCase(
      daoMock as unknown as FilesDao,
      storageMock as unknown as FileStorageService,
    );
    const downloadUseCase = new DownloadFileUseCase(
      daoMock as unknown as FilesDao,
      storageMock as unknown as FileStorageService,
    );

    beforeEach(() => {
      vi.clearAllMocks();
    });

    it('cleans up stored file if DB creation fails', async () => {
      storageMock.save.mockResolvedValue('2026/12/file-1.txt');
      daoMock.createFile.mockRejectedValue(new Error('DB down'));

      await expect(
        uploadUseCase.execute(student, {
          originalname: 'hw.txt',
          mimetype: 'text/plain',
          size: 5,
          buffer: Buffer.from('hello'),
        }),
      ).rejects.toThrow('DB down');

      expect(storageMock.delete).toHaveBeenCalledWith('2026/12/file-1.txt');
    });

    it('throws NotFoundException when file does not exist', async () => {
      daoMock.findFileById.mockResolvedValue(null);

      await expect(downloadUseCase.execute(student, 'file-1')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('allows student to download published material attachment from enrolled course', async () => {
      const now = new Date();
      daoMock.findFileById.mockResolvedValue({
        id: 'file-1',
        uploaderId: 'teacher-1',
        storageKey: '2026/12/mat.pdf',
        originalName: 'mat.pdf',
        mimeType: 'application/pdf',
        sizeBytes: 128,
        material: {
          id: 'mat-1',
          publishedAt: now,
          lesson: { id: 'lesson-1', courseId: 'course-1', publishedAt: now },
        },
        submission: null,
      });
      daoMock.findStudentGroupIds.mockResolvedValue(['group-1']);
      daoMock.findCourseIdsForGroups.mockResolvedValue(['course-1']);
      storageMock.openReadStream.mockResolvedValue(Readable.from(['%PDF-1.7']));

      const result = await downloadUseCase.execute(student, 'file-1');

      expect(result.originalName).toBe('mat.pdf');
      expect(storageMock.openReadStream).toHaveBeenCalledWith(
        '2026/12/mat.pdf',
      );
    });

    it('denies student downloading unpublished material attachment', async () => {
      daoMock.findFileById.mockResolvedValue({
        id: 'file-1',
        uploaderId: 'teacher-1',
        storageKey: '2026/12/mat.pdf',
        originalName: 'mat.pdf',
        mimeType: 'application/pdf',
        sizeBytes: 128,
        material: {
          id: 'mat-1',
          publishedAt: null,
          lesson: {
            id: 'lesson-1',
            courseId: 'course-1',
            publishedAt: new Date(),
          },
        },
        submission: null,
      });

      await expect(downloadUseCase.execute(student, 'file-1')).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('allows assigned teacher to download student submission file and denies parent', async () => {
      daoMock.findFileById.mockResolvedValue({
        id: 'file-2',
        uploaderId: 'student-1',
        storageKey: '2026/12/hw.ino',
        originalName: 'hw.ino',
        mimeType: 'text/plain',
        sizeBytes: 64,
        material: null,
        submission: {
          id: 'sub-1',
          studentId: 'student-1',
          assignment: {
            id: 'assign-1',
            groupId: 'group-1',
            lesson: { courseId: 'course-1' },
          },
        },
      });
      daoMock.findTeacherAssignment.mockResolvedValue({ id: 'ta-1' });
      storageMock.openReadStream.mockResolvedValue(Readable.from(['void setup(){}']));

      const teacherResult = await downloadUseCase.execute(teacher, 'file-2');
      expect(teacherResult.originalName).toBe('hw.ino');

      await expect(downloadUseCase.execute(parent, 'file-2')).rejects.toThrow(
        ForbiddenException,
      );
    });
  });
});
