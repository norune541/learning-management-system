import { ForbiddenException, Injectable, Optional } from '@nestjs/common';
import type {
  CourseSlugDto,
  ParentProgressGranularityDto,
  ParentProgressQueryDto,
  SubmissionStatusDto,
} from '@ktech/shared';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.js';
import { AuditService } from '../../audit/audit.service.js';
import type {
  ParentAssignmentStatusDto,
  ParentChildProgressResponseDto,
  ParentCourseProgressDto,
  ParentProgressDynamicsPointDto,
  ParentProgressSummaryDto,
  ParentQuizItemDto,
  ParentQuizSummaryDto,
} from '../dto/parent.dto.js';
import { ParentDao } from '../parent.dao.js';

const MS_PER_DAY = 86_400_000;
const MAX_CONTINUOUS_DYNAMICS_BUCKETS = 120;

type AssignmentProgressItem = {
  courseId: string;
  courseSlug: CourseSlugDto;
  courseTitle: string;
  status: 'NOT_SUBMITTED' | SubmissionStatusDto;
  publishedAt: Date | null;
  approvedAt: Date | null;
};

type PeriodBucket = {
  periodKey: string;
  periodStart: Date;
  periodEnd: Date;
};

function getPeriodBucket(
  date: Date,
  granularity: ParentProgressGranularityDto,
): PeriodBucket {
  if (granularity === 'month') {
    const year = date.getUTCFullYear();
    const month = date.getUTCMonth();
    return {
      periodKey: `${year}-${String(month + 1).padStart(2, '0')}`,
      periodStart: new Date(Date.UTC(year, month, 1, 0, 0, 0, 0)),
      periodEnd: new Date(Date.UTC(year, month + 1, 0, 23, 59, 59, 999)),
    };
  }

  const dayOfWeek = (date.getUTCDay() + 6) % 7;
  const periodStart = new Date(
    Date.UTC(
      date.getUTCFullYear(),
      date.getUTCMonth(),
      date.getUTCDate() - dayOfWeek,
      0,
      0,
      0,
      0,
    ),
  );
  const periodEnd = new Date(
    Date.UTC(
      periodStart.getUTCFullYear(),
      periodStart.getUTCMonth(),
      periodStart.getUTCDate() + 6,
      23,
      59,
      59,
      999,
    ),
  );
  const thursday = new Date(periodStart.getTime() + 3 * MS_PER_DAY);
  const isoYear = thursday.getUTCFullYear();
  const jan1Ms = Date.UTC(isoYear, 0, 1);
  const isoWeek = Math.floor((thursday.getTime() - jan1Ms) / MS_PER_DAY / 7) + 1;

  return {
    periodKey: `${isoYear}-W${String(isoWeek).padStart(2, '0')}`,
    periodStart,
    periodEnd,
  };
}

function getNextBucketStart(
  periodStart: Date,
  granularity: ParentProgressGranularityDto,
): Date {
  if (granularity === 'month') {
    return new Date(
      Date.UTC(
        periodStart.getUTCFullYear(),
        periodStart.getUTCMonth() + 1,
        1,
        0,
        0,
        0,
        0,
      ),
    );
  }
  return new Date(
    Date.UTC(
      periodStart.getUTCFullYear(),
      periodStart.getUTCMonth(),
      periodStart.getUTCDate() + 7,
      0,
      0,
      0,
      0,
    ),
  );
}

function collectBuckets(
  items: AssignmentProgressItem[],
  granularity: ParentProgressGranularityDto,
): PeriodBucket[] {
  const eventBuckets = new Map<string, PeriodBucket>();
  let minStartMs = Number.POSITIVE_INFINITY;
  let maxStartMs = Number.NEGATIVE_INFINITY;

  for (const item of items) {
    const dates = [item.publishedAt, item.approvedAt].filter(
      (value): value is Date => value !== null,
    );
    for (const date of dates) {
      const bucket = getPeriodBucket(date, granularity);
      eventBuckets.set(bucket.periodKey, bucket);
      const startMs = bucket.periodStart.getTime();
      if (startMs < minStartMs) minStartMs = startMs;
      if (startMs > maxStartMs) maxStartMs = startMs;
    }
  }

  if (eventBuckets.size === 0) {
    return [];
  }

  const continuous: PeriodBucket[] = [];
  let cursor = new Date(minStartMs);
  while (
    cursor.getTime() <= maxStartMs &&
    continuous.length <= MAX_CONTINUOUS_DYNAMICS_BUCKETS
  ) {
    const bucket = getPeriodBucket(cursor, granularity);
    continuous.push(bucket);
    cursor = getNextBucketStart(bucket.periodStart, granularity);
  }

  if (continuous.length <= MAX_CONTINUOUS_DYNAMICS_BUCKETS) {
    return continuous;
  }

  return Array.from(eventBuckets.values()).sort(
    (a, b) => a.periodStart.getTime() - b.periodStart.getTime(),
  );
}

function buildProgressDynamics(
  items: AssignmentProgressItem[],
  granularity: ParentProgressGranularityDto,
): ParentProgressDynamicsPointDto[] {
  const buckets = collectBuckets(items, granularity);

  return buckets.map((bucket) => {
    const startMs = bucket.periodStart.getTime();
    const endMs = bucket.periodEnd.getTime();

    let approvedInPeriodCount = 0;
    let assignedCumulativeCount = 0;
    let approvedCumulativeCount = 0;

    for (const item of items) {
      if (item.publishedAt && item.publishedAt.getTime() <= endMs) {
        assignedCumulativeCount += 1;
      }
      if (item.status === 'APPROVED') {
        const effectiveApprovedMs = (
          item.approvedAt ?? item.publishedAt
        )?.getTime();
        if (effectiveApprovedMs !== undefined) {
          if (effectiveApprovedMs >= startMs && effectiveApprovedMs <= endMs) {
            approvedInPeriodCount += 1;
          }
          if (effectiveApprovedMs <= endMs) {
            approvedCumulativeCount += 1;
          }
        }
      }
    }

    return {
      periodKey: bucket.periodKey,
      periodStart: bucket.periodStart,
      periodEnd: bucket.periodEnd,
      approvedInPeriodCount,
      assignedCumulativeCount,
      approvedCumulativeCount,
      completionPercent:
        assignedCumulativeCount === 0
          ? null
          : Math.round(
              (approvedCumulativeCount / assignedCumulativeCount) * 100,
            ),
    };
  });
}

function summarizeProgress(
  items: AssignmentProgressItem[],
): ParentProgressSummaryDto {
  const assignedCount = items.length;
  let submittedCount = 0;
  let approvedCount = 0;
  let pendingReviewCount = 0;
  let revisionRequiredCount = 0;

  for (const item of items) {
    if (item.status !== 'NOT_SUBMITTED') {
      submittedCount += 1;
    }
    if (item.status === 'APPROVED') {
      approvedCount += 1;
    } else if (item.status === 'SUBMITTED') {
      pendingReviewCount += 1;
    } else if (item.status === 'REVISION_REQUIRED') {
      revisionRequiredCount += 1;
    }
  }

  return {
    assignedCount,
    submittedCount,
    approvedCount,
    pendingReviewCount,
    revisionRequiredCount,
    notSubmittedCount: assignedCount - submittedCount,
    incompleteCount: assignedCount - approvedCount,
    completionPercent:
      assignedCount === 0
        ? null
        : Math.round((approvedCount / assignedCount) * 100),
  };
}

function summarizeQuizzes(items: ParentQuizItemDto[]): ParentQuizSummaryDto {
  const totalQuizzes = items.length;
  let completedQuizzes = 0;
  let correctAnswersCount = 0;
  let totalQuestionsCount = 0;

  for (const item of items) {
    if (item.attemptStatus === 'COMPLETED' && item.correctCount !== null) {
      completedQuizzes += 1;
      correctAnswersCount += item.correctCount;
      totalQuestionsCount += item.totalQuestions;
    }
  }

  return {
    totalQuizzes,
    completedQuizzes,
    notCompletedQuizzes: totalQuizzes - completedQuizzes,
    correctAnswersCount,
    totalQuestionsCount,
    averageScorePercent:
      totalQuestionsCount === 0
        ? null
        : Math.round((correctAnswersCount / totalQuestionsCount) * 100),
  };
}

@Injectable()
export class GetChildProgressUseCase {
  constructor(
    private readonly parentDao: ParentDao,
    @Optional() private readonly audit?: AuditService,
  ) {}

  async execute(
    user: AuthenticatedUser,
    studentId: string,
    query: ParentProgressQueryDto,
  ): Promise<ParentChildProgressResponseDto> {
    const link = await this.parentDao.findParentStudentLink(
      user.userId,
      studentId,
    );
    if (!link) {
      void this.audit?.log({
        actorId: user.userId,
        action: 'PARENT_PROGRESS_ACCESS',
        entityType: 'User',
        entityId: studentId,
        outcome: 'DENIED',
      });
      throw new ForbiddenException(
        'You do not have access to this student profile',
      );
    }

    const groupIds = link.student.enrollments.map(
      (enrollment) => enrollment.group.id,
    );
    const rows =
      await this.parentDao.findPublishedAssignmentsWithStudentSubmissions(
        studentId,
        groupIds,
        query,
      );

    const assignmentItems: ParentAssignmentStatusDto[] = [];
    const progressInputs: AssignmentProgressItem[] = [];
    const byCourseMap = new Map<string, AssignmentProgressItem[]>();
    const quizItems: ParentQuizItemDto[] = [];

    for (const assignment of rows) {
      const latest = assignment.submissions[0];
      const status: 'NOT_SUBMITTED' | SubmissionStatusDto = latest
        ? latest.status
        : 'NOT_SUBMITTED';

      const latestReviewedAt = latest?.review
        ? latest.review.reviewedAt
        : null;
      const progressItem: AssignmentProgressItem = {
        courseId: assignment.lesson.course.id,
        courseSlug: assignment.lesson.course.slug,
        courseTitle: assignment.lesson.course.title,
        status,
        publishedAt: assignment.publishedAt ?? null,
        approvedAt: status === 'APPROVED' ? latestReviewedAt : null,
      };
      progressInputs.push(progressItem);

      const courseBucket = byCourseMap.get(progressItem.courseId) ?? [];
      courseBucket.push(progressItem);
      byCourseMap.set(progressItem.courseId, courseBucket);

      assignmentItems.push({
        assignmentId: assignment.id,
        assignmentTitle: assignment.title,
        courseId: assignment.lesson.course.id,
        courseTitle: assignment.lesson.course.title,
        lessonTitle: assignment.lesson.title,
        status,
        latestVersion: latest ? latest.version : null,
        latestSubmittedAt: latest ? latest.submittedAt : null,
        latestReviewedAt,
      });

      if (latest?.quiz) {
        const latestAttempt = latest.quiz.attempts[0];
        quizItems.push({
          quizId: latest.quiz.id,
          assignmentId: assignment.id,
          assignmentTitle: assignment.title,
          courseId: assignment.lesson.course.id,
          courseTitle: assignment.lesson.course.title,
          submissionVersion: latest.version,
          quizStatus: latest.quiz.status,
          quizTitle: latest.quiz.title,
          attemptStatus: latestAttempt ? 'COMPLETED' : 'NOT_COMPLETED',
          correctCount: latestAttempt ? latestAttempt.correctCount : null,
          totalQuestions: latestAttempt
            ? latestAttempt.totalQuestions
            : latest.quiz._count.questions,
          scorePercent: latestAttempt ? latestAttempt.scorePercent : null,
          completedAt: latestAttempt ? latestAttempt.completedAt : null,
          recommendation: latestAttempt
            ? latestAttempt.recommendation
            : latest.quiz.recommendation,
        });
      }
    }

    const quizSummary = summarizeQuizzes(quizItems);

    const byCourse: ParentCourseProgressDto[] = Array.from(
      byCourseMap.entries(),
    ).map(([courseId, items]) => ({
      courseId,
      courseSlug: items[0].courseSlug,
      courseTitle: items[0].courseTitle,
      ...summarizeProgress(items),
    }));

    return {
      child: {
        studentId: link.student.id,
        login: link.student.login,
        firstName: link.student.firstName,
        lastName: link.student.lastName,
        groups: link.student.enrollments.map(
          (enrollment) => enrollment.group.name,
        ),
      },
      summary: summarizeProgress(progressInputs),
      byCourse,
      assignments: assignmentItems,
      dynamics: buildProgressDynamics(
        progressInputs,
        query.granularity ?? 'week',
      ),
      quizSummary,
      quizzes: quizItems,
    };
  }
}
