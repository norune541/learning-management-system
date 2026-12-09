import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class FilesDao {
  constructor(private readonly prisma: PrismaService) {}

  createFile(data: {
    uploaderId: string;
    storageKey: string;
    originalName: string;
    mimeType: string;
    sizeBytes: number;
    sha256: string;
  }) {
    return this.prisma.storedFile.create({ data });
  }

  findFileById(fileId: string) {
    return this.prisma.storedFile.findUnique({
      where: { id: fileId },
      include: {
        material: {
          select: {
            id: true,
            publishedAt: true,
            lesson: {
              select: {
                id: true,
                courseId: true,
                publishedAt: true,
              },
            },
          },
        },
        submission: {
          select: {
            id: true,
            studentId: true,
            assignment: {
              select: {
                id: true,
                groupId: true,
                lesson: { select: { courseId: true } },
              },
            },
          },
        },
      },
    });
  }

  async assertFileAttachableByUser(fileId: string, userId: string) {
    const file = await this.prisma.storedFile.findUnique({
      where: { id: fileId },
      select: {
        id: true,
        uploaderId: true,
        material: { select: { id: true } },
        submission: { select: { id: true } },
      },
    });

    if (!file) {
      throw new NotFoundException('File not found');
    }
    if (file.uploaderId !== userId) {
      throw new ForbiddenException('You can only attach files you uploaded');
    }
    if (file.material || file.submission) {
      throw new ConflictException('File is already attached to another record');
    }
  }

  findStudentGroupIds(studentId: string) {
    return this.prisma.enrollment
      .findMany({
        where: { studentId },
        select: { groupId: true },
      })
      .then((rows) => rows.map((row) => row.groupId));
  }

  findCourseIdsForGroups(groupIds: string[]) {
    if (groupIds.length === 0) {
      return Promise.resolve<string[]>([]);
    }
    return this.prisma.teacherAssignment
      .findMany({
        where: { groupId: { in: groupIds } },
        select: { courseId: true },
        distinct: ['courseId'],
      })
      .then((rows) => rows.map((row) => row.courseId));
  }

  findTeacherAssignment(teacherId: string, courseId: string, groupId?: string) {
    return this.prisma.teacherAssignment.findFirst({
      where: {
        teacherId,
        courseId,
        ...(groupId ? { groupId } : {}),
      },
      select: { id: true },
    });
  }
}
