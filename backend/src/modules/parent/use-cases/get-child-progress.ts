import { ForbiddenException, Injectable } from '@nestjs/common';
import type {
  CourseSlugDto,
  ParentProgressQueryDto,
  SubmissionStatusDto,
} from '@ktech/shared';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.js';
import type {
  ParentAssignmentStatusDto,
  ParentChildProgressResponseDto,
  ParentCourseProgressDto,
  ParentProgressSummaryDto,
} from '../dto/parent.dto.js';
import { ParentDao } from '../parent.dao.js';

type AssignmentProgressItem = {
  courseId: string;
  courseSlug: CourseSlugDto;
  courseTitle: string;
  status: 'NOT_SUBMITTED' | SubmissionStatusDto;
};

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

@Injectable()
export class GetChildProgressUseCase {
  constructor(private readonly parentDao: ParentDao) {}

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

    for (const assignment of rows) {
      const latest = assignment.submissions[0];
      const status: 'NOT_SUBMITTED' | SubmissionStatusDto = latest
        ? latest.status
        : 'NOT_SUBMITTED';

      const progressItem: AssignmentProgressItem = {
        courseId: assignment.lesson.course.id,
        courseSlug: assignment.lesson.course.slug,
        courseTitle: assignment.lesson.course.title,
        status,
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
        latestReviewedAt: latest?.review ? latest.review.reviewedAt : null,
      });
    }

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
    };
  }
}
