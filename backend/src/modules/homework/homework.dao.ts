import { ConflictException, Injectable } from '@nestjs/common';
import type {
  ListTeacherReviewQueueQueryDto,
  ReviewDecisionDto,
} from '@ktech/shared';
import { isPrismaUniqueConstraintError } from '../../common/prisma/prisma-errors.js';
import { SubmissionStatus } from '../../generated/prisma/enums.js';
import { PrismaService } from '../../prisma/prisma.service.js';

const FILE_ATTACHMENT_SELECT = {
  id: true,
  originalName: true,
  mimeType: true,
  sizeBytes: true,
} as const;

@Injectable()
export class HomeworkDao {
  constructor(private readonly prisma: PrismaService) {}

  findLessonWithCourse(lessonId: string) {
    return this.prisma.lesson.findUnique({
      where: { id: lessonId },
      select: { id: true, courseId: true, title: true },
    });
  }

  findTeacherAssignment(teacherId: string, courseId: string, groupId: string) {
    return this.prisma.teacherAssignment.findUnique({
      where: {
        teacherId_courseId_groupId: {
          teacherId,
          courseId,
          groupId,
        },
      },
    });
  }

  findTeacherAssignments(teacherId: string) {
    return this.prisma.teacherAssignment.findMany({
      where: { teacherId },
      select: { courseId: true, groupId: true },
    });
  }

  findStudentGroupIds(studentId: string) {
    return this.prisma.enrollment
      .findMany({
        where: { studentId },
        select: { groupId: true },
      })
      .then((rows) => rows.map((row) => row.groupId));
  }

  createAssignment(data: {
    lessonId: string;
    groupId: string;
    authorId: string;
    title: string;
    description: string;
    dueAt: Date | null;
    publishedAt: Date | null;
  }) {
    return this.prisma.assignment.create({
      data,
      include: {
        lesson: {
          select: {
            id: true,
            title: true,
            course: { select: { id: true, slug: true, title: true } },
          },
        },
        group: { select: { id: true, name: true } },
      },
    });
  }

  findAssignmentById(assignmentId: string) {
    return this.prisma.assignment.findUnique({
      where: { id: assignmentId },
      include: {
        lesson: {
          select: {
            id: true,
            title: true,
            courseId: true,
            publishedAt: true,
            course: { select: { id: true, slug: true, title: true } },
          },
        },
        group: { select: { id: true, name: true } },
      },
    });
  }

  updateAssignment(
    assignmentId: string,
    data: {
      title?: string;
      description?: string;
      dueAt?: Date | null;
      publishedAt?: Date | null;
    },
  ) {
    return this.prisma.assignment.update({
      where: { id: assignmentId },
      data,
      include: {
        lesson: {
          select: {
            id: true,
            title: true,
            course: { select: { id: true, slug: true, title: true } },
          },
        },
        group: { select: { id: true, name: true } },
      },
    });
  }

  findAssignmentsForStudent(studentId: string, groupIds: string[]) {
    if (groupIds.length === 0) {
      return Promise.resolve([]);
    }

    return this.prisma.assignment.findMany({
      where: {
        groupId: { in: groupIds },
        publishedAt: { not: null },
        lesson: { publishedAt: { not: null } },
      },
      orderBy: { createdAt: 'desc' },
      include: {
        lesson: {
          select: {
            id: true,
            title: true,
            course: { select: { id: true, slug: true, title: true } },
          },
        },
        group: { select: { id: true, name: true } },
        submissions: {
          where: { studentId },
          orderBy: { version: 'desc' },
          take: 1,
          select: { version: true, status: true },
        },
      },
    });
  }

  findAssignmentsForTeacher(
    teacherAssignments: Array<{ courseId: string; groupId: string }>,
  ) {
    if (teacherAssignments.length === 0) {
      return Promise.resolve([]);
    }

    return this.prisma.assignment.findMany({
      where: {
        OR: teacherAssignments.map((pair) => ({
          groupId: pair.groupId,
          lesson: { courseId: pair.courseId },
        })),
      },
      orderBy: { createdAt: 'desc' },
      include: {
        lesson: {
          select: {
            id: true,
            title: true,
            course: { select: { id: true, slug: true, title: true } },
          },
        },
        group: { select: { id: true, name: true } },
      },
    });
  }

  findSubmissionsForAssignment(assignmentId: string, studentId?: string) {
    return this.prisma.submission.findMany({
      where: {
        assignmentId,
        ...(studentId ? { studentId } : {}),
      },
      orderBy: [{ submittedAt: 'desc' }, { version: 'desc' }],
      include: {
        student: {
          select: { id: true, login: true, firstName: true, lastName: true },
        },
        file: { select: FILE_ATTACHMENT_SELECT },
        review: true,
      },
    });
  }

  createNextSubmissionVersion(
    assignmentId: string,
    studentId: string,
    answerText: string,
    fileId: string | null,
  ) {
    return this.prisma.$transaction(async (tx) => {
      const latest = await tx.submission.findFirst({
        where: { assignmentId, studentId },
        orderBy: { version: 'desc' },
      });

      if (latest?.status === SubmissionStatus.SUBMITTED) {
        throw new ConflictException(
          'Your latest submission is still awaiting teacher review',
        );
      }

      if (latest?.status === SubmissionStatus.APPROVED) {
        throw new ConflictException('This assignment has already been approved');
      }

      const nextVersion = (latest?.version ?? 0) + 1;

      try {
        return await tx.submission.create({
          data: {
            assignmentId,
            studentId,
            fileId,
            version: nextVersion,
            status: SubmissionStatus.SUBMITTED,
            answerText,
          },
          include: {
            student: {
              select: { id: true, login: true, firstName: true, lastName: true },
            },
            file: { select: FILE_ATTACHMENT_SELECT },
            review: true,
          },
        });
      } catch (error) {
        if (isPrismaUniqueConstraintError(error)) {
          throw new ConflictException(
            'A newer submission version was already created; please retry',
          );
        }
        throw error;
      }
    });
  }

  findTeacherReviewQueue(
    teacherAssignments: Array<{ courseId: string; groupId: string }>,
    filters: ListTeacherReviewQueueQueryDto,
  ) {
    if (teacherAssignments.length === 0) {
      return Promise.resolve([]);
    }

    const matchingScopes = teacherAssignments.filter(
      (pair) => !filters.courseId || pair.courseId === filters.courseId,
    );

    if (matchingScopes.length === 0) {
      return Promise.resolve([]);
    }

    return this.prisma.submission.findMany({
      where: {
        ...(filters.status ? { status: filters.status } : {}),
        assignment: {
          ...(filters.lessonId ? { lessonId: filters.lessonId } : {}),
          OR: matchingScopes.map((pair) => ({
            groupId: pair.groupId,
            lesson: { courseId: pair.courseId },
          })),
        },
      },
      orderBy: { submittedAt: 'desc' },
      include: {
        student: {
          select: { id: true, login: true, firstName: true, lastName: true },
        },
        file: { select: FILE_ATTACHMENT_SELECT },
        review: true,
        assignment: {
          select: {
            id: true,
            title: true,
            group: { select: { id: true, name: true } },
            lesson: {
              select: {
                id: true,
                title: true,
                course: { select: { id: true, title: true } },
              },
            },
          },
        },
      },
    });
  }

  findSubmissionWithContext(submissionId: string) {
    return this.prisma.submission.findUnique({
      where: { id: submissionId },
      include: {
        assignment: {
          select: {
            id: true,
            groupId: true,
            lesson: { select: { courseId: true } },
          },
        },
      },
    });
  }

  reviewSubmission(
    submissionId: string,
    teacherId: string,
    decision: ReviewDecisionDto,
    comment: string,
  ) {
    return this.prisma.$transaction(async (tx) => {
      const submission = await tx.submission.findUnique({
        where: { id: submissionId },
      });

      if (!submission || submission.status !== SubmissionStatus.SUBMITTED) {
        throw new ConflictException(
          'Only submissions awaiting review can be reviewed',
        );
      }

      try {
        const review = await tx.review.create({
          data: {
            submissionId,
            teacherId,
            decision,
            comment,
          },
        });

        const updated = await tx.submission.update({
          where: { id: submissionId },
          data: { status: decision },
          include: {
            student: {
              select: { id: true, login: true, firstName: true, lastName: true },
            },
            file: { select: FILE_ATTACHMENT_SELECT },
          },
        });

        return { ...updated, review };
      } catch (error) {
        if (isPrismaUniqueConstraintError(error)) {
          throw new ConflictException(
            'Only submissions awaiting review can be reviewed',
          );
        }
        throw error;
      }
    });
  }
}
