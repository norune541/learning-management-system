import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';

const FILE_ATTACHMENT_SELECT = {
  id: true,
  originalName: true,
  mimeType: true,
  sizeBytes: true,
} as const;

@Injectable()
export class LearningDao {
  constructor(private readonly prisma: PrismaService) {}

  findStudentGroupIds(studentId: string) {
    return this.prisma.enrollment
      .findMany({
        where: { studentId },
        select: { groupId: true },
      })
      .then((rows) => rows.map((row) => row.groupId));
  }

  findTeacherAssignments(teacherId: string) {
    return this.prisma.teacherAssignment.findMany({
      where: { teacherId },
      select: { courseId: true, groupId: true },
    });
  }

  findTeacherCourseGroups(teacherId: string, courseId: string) {
    return this.prisma.teacherAssignment
      .findMany({
        where: { teacherId, courseId },
        select: {
          group: { select: { id: true, name: true } },
        },
        orderBy: { group: { name: 'asc' } },
      })
      .then((rows) => rows.map((row) => row.group));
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

  findCoursesByIds(courseIds: string[], publishedLessonsOnly: boolean) {
    if (courseIds.length === 0) {
      return Promise.resolve([]);
    }
    return this.prisma.course.findMany({
      where: { id: { in: courseIds } },
      orderBy: { title: 'asc' },
      include: {
        _count: {
          select: {
            lessons: publishedLessonsOnly
              ? { where: { publishedAt: { not: null } } }
              : true,
          },
        },
      },
    });
  }

  findLessonsByCourseId(courseId: string, publishedOnly: boolean) {
    return this.prisma.lesson.findMany({
      where: {
        courseId,
        ...(publishedOnly ? { publishedAt: { not: null } } : {}),
      },
      orderBy: { orderIndex: 'asc' },
    });
  }

  findLessonById(lessonId: string) {
    return this.prisma.lesson.findUnique({
      where: { id: lessonId },
      include: {
        course: { select: { id: true, title: true } },
      },
    });
  }

  findMaterialsByLessonId(lessonId: string, publishedOnly: boolean) {
    return this.prisma.material.findMany({
      where: {
        lessonId,
        ...(publishedOnly ? { publishedAt: { not: null } } : {}),
      },
      orderBy: { createdAt: 'asc' },
      include: {
        file: { select: FILE_ATTACHMENT_SELECT },
      },
    });
  }

  findAssignmentsByLessonAndGroups(
    lessonId: string,
    groupIds: string[],
    publishedOnly: boolean,
  ) {
    if (groupIds.length === 0) {
      return Promise.resolve([]);
    }
    return this.prisma.assignment.findMany({
      where: {
        lessonId,
        groupId: { in: groupIds },
        ...(publishedOnly ? { publishedAt: { not: null } } : {}),
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  createLesson(data: {
    courseId: string;
    title: string;
    summary: string;
    orderIndex: number;
    publishedAt: Date | null;
  }) {
    return this.prisma.lesson.create({ data });
  }

  updateLesson(
    lessonId: string,
    data: {
      title?: string;
      summary?: string;
      orderIndex?: number;
      publishedAt?: Date | null;
    },
  ) {
    return this.prisma.lesson.update({
      where: { id: lessonId },
      data,
    });
  }

  createMaterial(data: {
    lessonId: string;
    ownerId: string;
    fileId: string | null;
    title: string;
    content: string;
    publishedAt: Date | null;
  }) {
    return this.prisma.material.create({
      data,
      include: {
        file: { select: FILE_ATTACHMENT_SELECT },
      },
    });
  }

  findMaterialById(materialId: string) {
    return this.prisma.material.findUnique({
      where: { id: materialId },
      include: {
        lesson: { select: { id: true, courseId: true } },
        file: { select: FILE_ATTACHMENT_SELECT },
      },
    });
  }

  updateMaterial(
    materialId: string,
    data: {
      title?: string;
      content?: string;
      fileId?: string | null;
      publishedAt?: Date | null;
    },
  ) {
    return this.prisma.material.update({
      where: { id: materialId },
      data,
      include: {
        file: { select: FILE_ATTACHMENT_SELECT },
      },
    });
  }
}
