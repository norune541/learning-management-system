import { ForbiddenException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.js';
import { CourseSlug, SubmissionStatus } from '../../../generated/prisma/enums.js';
import { ParentDao } from '../parent.dao.js';
import { GetChildProgressUseCase } from '../use-cases/get-child-progress.js';
import { ListChildrenUseCase } from '../use-cases/list-children.js';

describe('Parent use cases', () => {
  const parent: AuthenticatedUser = {
    userId: 'parent-1',
    login: 'oleg.parent',
    email: 'oleg@kidsintech.local',
    role: 'PARENT',
  };

  const daoMock = {
    findChildrenForParent: vi.fn(),
    findParentStudentLink: vi.fn(),
    findPublishedAssignmentsWithStudentSubmissions: vi.fn(),
  };

  const dao = daoMock as unknown as ParentDao;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('ListChildrenUseCase', () => {
    const useCase = new ListChildrenUseCase(dao);

    it('maps linked children with group names', async () => {
      daoMock.findChildrenForParent.mockResolvedValue([
        {
          student: {
            id: 'student-1',
            login: 'alisa.student',
            firstName: 'Алиса',
            lastName: 'Иванова',
            enrollments: [{ group: { id: 'group-1', name: 'Lab 1' } }],
          },
        },
      ]);

      const result = await useCase.execute(parent);

      expect(result).toEqual([
        {
          studentId: 'student-1',
          login: 'alisa.student',
          firstName: 'Алиса',
          lastName: 'Иванова',
          groups: ['Lab 1'],
        },
      ]);
    });
  });

  describe('GetChildProgressUseCase', () => {
    const useCase = new GetChildProgressUseCase(dao);

    it('throws ForbiddenException when student is not linked to parent', async () => {
      daoMock.findParentStudentLink.mockResolvedValue(null);

      await expect(
        useCase.execute(parent, 'student-2', {}),
      ).rejects.toThrow(ForbiddenException);
    });

    it('returns null completionPercent when no assignments exist', async () => {
      daoMock.findParentStudentLink.mockResolvedValue({
        student: {
          id: 'student-1',
          login: 'alisa.student',
          firstName: 'Алиса',
          lastName: 'Иванова',
          enrollments: [{ group: { id: 'group-1', name: 'Lab 1' } }],
        },
      });
      daoMock.findPublishedAssignmentsWithStudentSubmissions.mockResolvedValue(
        [],
      );

      const result = await useCase.execute(parent, 'student-1', {});

      expect(result.summary).toEqual({
        assignedCount: 0,
        submittedCount: 0,
        approvedCount: 0,
        pendingReviewCount: 0,
        revisionRequiredCount: 0,
        notSubmittedCount: 0,
        incompleteCount: 0,
        completionPercent: null,
      });
      expect(result.byCourse).toEqual([]);
      expect(result.assignments).toEqual([]);
      expect(result.dynamics).toEqual([]);
    });

    it('aggregates summary and per-course metrics accurately', async () => {
      const now = new Date('2026-12-02T12:00:00.000Z');
      daoMock.findParentStudentLink.mockResolvedValue({
        student: {
          id: 'student-1',
          login: 'alisa.student',
          firstName: 'Алиса',
          lastName: 'Иванова',
          enrollments: [{ group: { id: 'group-1', name: 'Lab 1' } }],
        },
      });
      daoMock.findPublishedAssignmentsWithStudentSubmissions.mockResolvedValue([
        {
          id: 'assign-1',
          title: 'HW 1',
          publishedAt: now,
          lesson: {
            id: 'lesson-1',
            title: 'Lesson 1',
            course: {
              id: 'course-1',
              slug: CourseSlug.ARDUINO,
              title: 'Arduino',
            },
          },
          submissions: [
            {
              version: 2,
              status: SubmissionStatus.APPROVED,
              submittedAt: now,
              review: { reviewedAt: now },
            },
          ],
        },
        {
          id: 'assign-2',
          title: 'HW 2',
          publishedAt: now,
          lesson: {
            id: 'lesson-2',
            title: 'Lesson 2',
            course: {
              id: 'course-1',
              slug: CourseSlug.ARDUINO,
              title: 'Arduino',
            },
          },
          submissions: [
            {
              version: 1,
              status: SubmissionStatus.REVISION_REQUIRED,
              submittedAt: now,
              review: { reviewedAt: now },
            },
          ],
        },
        {
          id: 'assign-3',
          title: 'HW 3',
          publishedAt: now,
          lesson: {
            id: 'lesson-3',
            title: 'Lesson 3',
            course: {
              id: 'course-2',
              slug: CourseSlug.ECOLOGY,
              title: 'Экология',
            },
          },
          submissions: [],
        },
      ]);

      const result = await useCase.execute(parent, 'student-1', {});

      expect(result.summary).toEqual({
        assignedCount: 3,
        submittedCount: 2,
        approvedCount: 1,
        pendingReviewCount: 0,
        revisionRequiredCount: 1,
        notSubmittedCount: 1,
        incompleteCount: 2,
        completionPercent: 33,
      });
      expect(result.byCourse).toHaveLength(2);
      expect(result.byCourse[0]).toMatchObject({
        courseId: 'course-1',
        assignedCount: 2,
        approvedCount: 1,
        revisionRequiredCount: 1,
        completionPercent: 50,
      });
      expect(result.assignments[2]?.status).toBe('NOT_SUBMITTED');
      expect(result.dynamics).toHaveLength(1);
      expect(result.dynamics[0]).toMatchObject({
        periodKey: '2026-W49',
        approvedInPeriodCount: 1,
        assignedCumulativeCount: 3,
        approvedCumulativeCount: 1,
        completionPercent: 33,
      });
    });

    it('builds weekly and monthly dynamics across multiple periods', async () => {
      daoMock.findParentStudentLink.mockResolvedValue({
        student: {
          id: 'student-1',
          login: 'alisa.student',
          firstName: 'Алиса',
          lastName: 'Иванова',
          enrollments: [{ group: { id: 'group-1', name: 'Lab 1' } }],
        },
      });
      daoMock.findPublishedAssignmentsWithStudentSubmissions.mockResolvedValue([
        {
          id: 'assign-1',
          title: 'HW 1',
          publishedAt: new Date('2026-11-10T10:00:00.000Z'),
          lesson: {
            id: 'lesson-1',
            title: 'Lesson 1',
            course: {
              id: 'course-1',
              slug: CourseSlug.ARDUINO,
              title: 'Arduino',
            },
          },
          submissions: [
            {
              version: 1,
              status: SubmissionStatus.APPROVED,
              submittedAt: new Date('2026-11-11T10:00:00.000Z'),
              review: { reviewedAt: new Date('2026-12-03T10:00:00.000Z') },
            },
          ],
        },
        {
          id: 'assign-2',
          title: 'HW 2',
          publishedAt: new Date('2026-11-24T10:00:00.000Z'),
          lesson: {
            id: 'lesson-2',
            title: 'Lesson 2',
            course: {
              id: 'course-1',
              slug: CourseSlug.ARDUINO,
              title: 'Arduino',
            },
          },
          submissions: [],
        },
      ]);

      const monthly = await useCase.execute(parent, 'student-1', {
        granularity: 'month',
      });

      expect(monthly.dynamics).toHaveLength(2);
      expect(monthly.dynamics[0]).toMatchObject({
        periodKey: '2026-11',
        approvedInPeriodCount: 0,
        assignedCumulativeCount: 2,
        approvedCumulativeCount: 0,
        completionPercent: 0,
      });
      expect(monthly.dynamics[1]).toMatchObject({
        periodKey: '2026-12',
        approvedInPeriodCount: 1,
        assignedCumulativeCount: 2,
        approvedCumulativeCount: 1,
        completionPercent: 50,
      });
    });
  });
});
