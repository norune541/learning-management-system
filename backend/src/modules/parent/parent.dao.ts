import { Injectable } from '@nestjs/common';
import type { ParentProgressQueryDto } from '@ktech/shared';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class ParentDao {
  constructor(private readonly prisma: PrismaService) {}

  findChildrenForParent(parentId: string) {
    return this.prisma.parentStudent.findMany({
      where: { parentId },
      include: {
        student: {
          select: {
            id: true,
            login: true,
            firstName: true,
            lastName: true,
            enrollments: {
              include: {
                group: { select: { id: true, name: true } },
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  findParentStudentLink(parentId: string, studentId: string) {
    return this.prisma.parentStudent.findUnique({
      where: {
        parentId_studentId: {
          parentId,
          studentId,
        },
      },
      include: {
        student: {
          select: {
            id: true,
            login: true,
            firstName: true,
            lastName: true,
            enrollments: {
              include: {
                group: { select: { id: true, name: true } },
              },
            },
          },
        },
      },
    });
  }

  findPublishedAssignmentsWithStudentSubmissions(
    studentId: string,
    groupIds: string[],
    filters: ParentProgressQueryDto,
  ) {
    if (groupIds.length === 0) {
      return Promise.resolve([]);
    }

    const publishedAtFilter =
      filters.from || filters.to
        ? {
            not: null,
            ...(filters.from ? { gte: new Date(filters.from) } : {}),
            ...(filters.to ? { lte: new Date(filters.to) } : {}),
          }
        : { not: null };

    return this.prisma.assignment.findMany({
      where: {
        groupId: { in: groupIds },
        publishedAt: publishedAtFilter,
        lesson: {
          publishedAt: { not: null },
          ...(filters.courseId ? { courseId: filters.courseId } : {}),
        },
      },
      orderBy: { publishedAt: 'desc' },
      include: {
        lesson: {
          select: {
            id: true,
            title: true,
            course: {
              select: { id: true, slug: true, title: true },
            },
          },
        },
        submissions: {
          where: { studentId },
          orderBy: { version: 'desc' },
          take: 1,
          include: {
            review: { select: { reviewedAt: true } },
            quiz: {
              select: {
                id: true,
                status: true,
                title: true,
                recommendation: true,
                _count: { select: { questions: true } },
                attempts: {
                  where: { studentId },
                  orderBy: { completedAt: 'desc' },
                  take: 1,
                  select: {
                    correctCount: true,
                    totalQuestions: true,
                    scorePercent: true,
                    recommendation: true,
                    completedAt: true,
                  },
                },
              },
            },
          },
        },
      },
    });
  }
}
