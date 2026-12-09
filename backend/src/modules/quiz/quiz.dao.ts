import { Injectable } from '@nestjs/common';
import type { ListQuizzesQueryDto } from '@ktech/shared';
import { QuizStatus } from '../../generated/prisma/enums.js';
import { PrismaService } from '../../prisma/prisma.service.js';

const QUIZ_CONTEXT_INCLUDE = {
  submission: {
    select: {
      id: true,
      studentId: true,
      version: true,
      student: {
        select: { id: true, login: true, firstName: true, lastName: true },
      },
      assignment: {
        select: {
          id: true,
          title: true,
          groupId: true,
          group: { select: { id: true, name: true } },
          lesson: {
            select: {
              id: true,
              title: true,
              courseId: true,
              course: { select: { id: true, slug: true, title: true } },
            },
          },
        },
      },
    },
  },
} as const;

@Injectable()
export class QuizDao {
  constructor(private readonly prisma: PrismaService) {}

  upsertGeneratingQuiz(submissionId: string) {
    return this.prisma.quiz.upsert({
      where: { submissionId },
      update: {
        status: QuizStatus.GENERATING,
        errorMessage: null,
      },
      create: {
        submissionId,
        status: QuizStatus.GENERATING,
      },
    });
  }

  findSubmissionGenerationContext(submissionId: string) {
    return this.prisma.submission.findUnique({
      where: { id: submissionId },
      select: {
        id: true,
        answerText: true,
        file: {
          select: {
            id: true,
            storageKey: true,
            originalName: true,
            mimeType: true,
            sizeBytes: true,
          },
        },
        assignment: {
          select: {
            title: true,
            description: true,
            lesson: {
              select: {
                title: true,
                summary: true,
                course: { select: { title: true } },
                materials: {
                  where: { publishedAt: { not: null } },
                  orderBy: { createdAt: 'asc' },
                  select: { title: true, content: true },
                },
              },
            },
          },
        },
      },
    });
  }

  saveGeneratedQuiz(
    quizId: string,
    data: {
      title: string;
      recommendation: string;
      questions: Array<{
        prompt: string;
        options: string[];
        correctIndex: number;
        explanation: string;
      }>;
    },
  ) {
    return this.prisma.$transaction(async (tx) => {
      await tx.quizQuestion.deleteMany({ where: { quizId } });

      const updated = await tx.quiz.update({
        where: { id: quizId },
        data: {
          status: QuizStatus.READY,
          title: data.title,
          recommendation: data.recommendation,
          errorMessage: null,
          generatedAt: new Date(),
        },
      });

      await tx.quizQuestion.createMany({
        data: data.questions.map((question, index) => ({
          quizId,
          orderIndex: index + 1,
          prompt: question.prompt,
          options: question.options,
          correctIndex: question.correctIndex,
          explanation: question.explanation,
        })),
      });

      return updated;
    });
  }

  markQuizFailed(quizId: string, errorMessage: string) {
    return this.prisma.quiz.update({
      where: { id: quizId },
      data: {
        status: QuizStatus.FAILED,
        errorMessage,
      },
    });
  }

  findTeacherAssignments(teacherId: string) {
    return this.prisma.teacherAssignment.findMany({
      where: { teacherId },
      select: { courseId: true, groupId: true },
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

  findQuizzesForStudent(studentId: string, filters: ListQuizzesQueryDto) {
    return this.prisma.quiz.findMany({
      where: {
        ...(filters.status ? { status: filters.status } : {}),
        submission: {
          studentId,
          ...(filters.courseId
            ? { assignment: { lesson: { courseId: filters.courseId } } }
            : {}),
        },
      },
      orderBy: { createdAt: 'desc' },
      include: {
        ...QUIZ_CONTEXT_INCLUDE,
        _count: { select: { questions: true } },
        attempts: {
          where: { studentId },
          orderBy: { completedAt: 'desc' },
          take: 1,
          select: { scorePercent: true, completedAt: true },
        },
      },
    });
  }

  findQuizzesForTeacher(
    teacherScopes: Array<{ courseId: string; groupId: string }>,
    filters: ListQuizzesQueryDto,
  ) {
    const matchingScopes = teacherScopes.filter(
      (scope) => !filters.courseId || scope.courseId === filters.courseId,
    );

    if (matchingScopes.length === 0) {
      return Promise.resolve([]);
    }

    return this.prisma.quiz.findMany({
      where: {
        ...(filters.status ? { status: filters.status } : {}),
        submission: {
          assignment: {
            OR: matchingScopes.map((scope) => ({
              groupId: scope.groupId,
              lesson: { courseId: scope.courseId },
            })),
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      include: {
        ...QUIZ_CONTEXT_INCLUDE,
        _count: { select: { questions: true } },
        attempts: {
          orderBy: { completedAt: 'desc' },
          take: 1,
          select: { scorePercent: true, completedAt: true },
        },
      },
    });
  }

  findQuizDetailsById(quizId: string) {
    return this.prisma.quiz.findUnique({
      where: { id: quizId },
      include: {
        ...QUIZ_CONTEXT_INCLUDE,
        questions: {
          orderBy: { orderIndex: 'asc' },
        },
        attempts: {
          orderBy: { completedAt: 'desc' },
          take: 1,
        },
      },
    });
  }

  findQuizDetailsBySubmissionId(submissionId: string) {
    return this.prisma.quiz.findUnique({
      where: { submissionId },
      include: {
        ...QUIZ_CONTEXT_INCLUDE,
        questions: {
          orderBy: { orderIndex: 'asc' },
        },
        attempts: {
          orderBy: { completedAt: 'desc' },
          take: 1,
        },
      },
    });
  }

  createAttempt(data: {
    quizId: string;
    studentId: string;
    answers: Array<{ questionId: string; selectedIndex: number }>;
    correctCount: number;
    totalQuestions: number;
    scorePercent: number;
    recommendation: string;
  }) {
    return this.prisma.quizAttempt.create({ data });
  }
}
