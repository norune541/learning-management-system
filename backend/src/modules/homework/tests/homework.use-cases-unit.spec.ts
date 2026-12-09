import {
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.js';
import {
  CourseSlug,
  ReviewDecision,
  SubmissionStatus,
} from '../../../generated/prisma/enums.js';
import { FilesDao } from '../../files/files.dao.js';
import { HomeworkDao } from '../homework.dao.js';
import { CreateAssignmentUseCase } from '../use-cases/create-assignment.js';
import { GetAssignmentDetailsUseCase } from '../use-cases/get-assignment-details.js';
import { ListAssignmentsUseCase } from '../use-cases/list-assignments.js';
import { ListTeacherReviewQueueUseCase } from '../use-cases/list-teacher-review-queue.js';
import { ReviewSubmissionUseCase } from '../use-cases/review-submission.js';
import { SubmitHomeworkUseCase } from '../use-cases/submit-homework.js';
import { UpdateAssignmentUseCase } from '../use-cases/update-assignment.js';

describe('Homework use cases', () => {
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

  const daoMock = {
    findLessonWithCourse: vi.fn(),
    findTeacherAssignment: vi.fn(),
    findTeacherAssignments: vi.fn(),
    findStudentGroupIds: vi.fn(),
    createAssignment: vi.fn(),
    findAssignmentById: vi.fn(),
    updateAssignment: vi.fn(),
    findAssignmentsForStudent: vi.fn(),
    findAssignmentsForTeacher: vi.fn(),
    findSubmissionsForAssignment: vi.fn(),
    createNextSubmissionVersion: vi.fn(),
    findTeacherReviewQueue: vi.fn(),
    findSubmissionWithContext: vi.fn(),
    reviewSubmission: vi.fn(),
  };

  const dao = daoMock as unknown as HomeworkDao;
  const filesDaoMock = {
    assertFileAttachableByUser: vi.fn(),
  };
  const filesDao = filesDaoMock as unknown as FilesDao;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('CreateAssignmentUseCase & UpdateAssignmentUseCase', () => {
    const createAssignment = new CreateAssignmentUseCase(dao);
    const updateAssignment = new UpdateAssignmentUseCase(dao);

    it('creates assignment for teacher in assigned course and group', async () => {
      const now = new Date();
      daoMock.findLessonWithCourse.mockResolvedValue({
        id: 'lesson-1',
        courseId: 'course-1',
        title: 'Lesson 1',
      });
      daoMock.findTeacherAssignment.mockResolvedValue({ id: 'ta-1' });
      daoMock.createAssignment.mockResolvedValue({
        id: 'assign-1',
        title: 'HW 1',
        description: 'Do it',
        dueAt: null,
        publishedAt: now,
        lesson: {
          id: 'lesson-1',
          title: 'Lesson 1',
          course: { id: 'course-1', slug: CourseSlug.ARDUINO, title: 'Arduino' },
        },
        group: { id: 'group-1', name: 'Lab 1' },
      });

      const result = await createAssignment.execute(teacher, {
        lessonId: 'lesson-1',
        groupId: 'group-1',
        title: 'HW 1',
        description: 'Do it',
        publish: true,
      });

      expect(result.id).toBe('assign-1');
      expect(result.currentStatus).toBe('NOT_SUBMITTED');
      expect(result.latestVersion).toBeNull();
    });

    it('throws NotFoundException when updating missing assignment', async () => {
      daoMock.findAssignmentById.mockResolvedValue(null);

      await expect(
        updateAssignment.execute(teacher, 'assign-1', { publish: true }),
      ).rejects.toThrow(NotFoundException);
    });

    it('updates dueAt to null and publishes assignment', async () => {
      const now = new Date();
      daoMock.findAssignmentById.mockResolvedValue({
        id: 'assign-1',
        groupId: 'group-1',
        publishedAt: null,
        lesson: {
          id: 'lesson-1',
          title: 'Lesson 1',
          courseId: 'course-1',
          course: { id: 'course-1', slug: CourseSlug.ARDUINO, title: 'Arduino' },
        },
        group: { id: 'group-1', name: 'Lab 1' },
      });
      daoMock.findTeacherAssignment.mockResolvedValue({ id: 'ta-1' });
      daoMock.updateAssignment.mockResolvedValue({
        id: 'assign-1',
        title: 'HW 1',
        description: 'Desc',
        dueAt: null,
        publishedAt: now,
        lesson: {
          id: 'lesson-1',
          title: 'Lesson 1',
          course: { id: 'course-1', slug: CourseSlug.ARDUINO, title: 'Arduino' },
        },
        group: { id: 'group-1', name: 'Lab 1' },
      });

      const result = await updateAssignment.execute(teacher, 'assign-1', {
        dueAt: null,
        publish: true,
      });

      expect(daoMock.updateAssignment).toHaveBeenCalledWith(
        'assign-1',
        expect.objectContaining({
          dueAt: null,
          publishedAt: expect.any(Date) as Date,
        }),
      );
      expect(result.publishedAt).toEqual(now);
    });
  });

  describe('ListAssignmentsUseCase', () => {
    const useCase = new ListAssignmentsUseCase(dao);

    it('maps student submission status and version', async () => {
      const now = new Date();
      daoMock.findStudentGroupIds.mockResolvedValue(['group-1']);
      daoMock.findAssignmentsForStudent.mockResolvedValue([
        {
          id: 'assign-1',
          title: 'HW 1',
          description: 'Desc',
          dueAt: null,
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
          group: { id: 'group-1', name: 'Lab 1' },
          submissions: [{ version: 2, status: SubmissionStatus.APPROVED }],
        },
      ]);

      const result = await useCase.execute(student);

      expect(result[0]?.currentStatus).toBe(SubmissionStatus.APPROVED);
      expect(result[0]?.latestVersion).toBe(2);
    });
  });

  describe('GetAssignmentDetailsUseCase', () => {
    const useCase = new GetAssignmentDetailsUseCase(dao);

    it('hides unpublished assignment from student', async () => {
      daoMock.findAssignmentById.mockResolvedValue({
        id: 'assign-1',
        groupId: 'group-1',
        publishedAt: null,
        lesson: {
          id: 'lesson-1',
          title: 'Lesson 1',
          courseId: 'course-1',
          publishedAt: new Date(),
          course: { id: 'course-1', slug: CourseSlug.ARDUINO, title: 'Arduino' },
        },
        group: { id: 'group-1', name: 'Lab 1' },
      });

      await expect(useCase.execute(student, 'assign-1')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('hides assignment of unpublished lesson from student', async () => {
      daoMock.findAssignmentById.mockResolvedValue({
        id: 'assign-1',
        groupId: 'group-1',
        publishedAt: new Date(),
        lesson: {
          id: 'lesson-1',
          title: 'Lesson 1',
          courseId: 'course-1',
          publishedAt: null,
          course: { id: 'course-1', slug: CourseSlug.ARDUINO, title: 'Arduino' },
        },
        group: { id: 'group-1', name: 'Lab 1' },
      });

      await expect(useCase.execute(student, 'assign-1')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('SubmitHomeworkUseCase', () => {
    const useCase = new SubmitHomeworkUseCase(dao, filesDao);

    it('rejects submission when parent lesson is unpublished', async () => {
      daoMock.findAssignmentById.mockResolvedValue({
        id: 'assign-1',
        groupId: 'group-1',
        publishedAt: new Date(),
        lesson: { publishedAt: null },
      });

      await expect(
        useCase.execute(student, 'assign-1', { answerText: 'My answer' }),
      ).rejects.toThrow(NotFoundException);
    });

    it('forbids submitting for a group student does not belong to', async () => {
      daoMock.findAssignmentById.mockResolvedValue({
        id: 'assign-1',
        groupId: 'group-2',
        publishedAt: new Date(),
        lesson: { publishedAt: new Date() },
      });
      daoMock.findStudentGroupIds.mockResolvedValue(['group-1']);

      await expect(
        useCase.execute(student, 'assign-1', { answerText: 'My answer' }),
      ).rejects.toThrow(ForbiddenException);
    });

    it('validates file ownership when submitting homework with an attachment', async () => {
      daoMock.findAssignmentById.mockResolvedValue({
        id: 'assign-1',
        groupId: 'group-1',
        publishedAt: new Date(),
        lesson: { publishedAt: new Date() },
      });
      daoMock.findStudentGroupIds.mockResolvedValue(['group-1']);
      filesDaoMock.assertFileAttachableByUser.mockResolvedValue(undefined);
      const now = new Date();
      daoMock.createNextSubmissionVersion.mockResolvedValue({
        id: 'sub-1',
        assignmentId: 'assign-1',
        version: 1,
        status: SubmissionStatus.SUBMITTED,
        answerText: '',
        fileId: 'file-1',
        file: {
          id: 'file-1',
          originalName: 'sketch.ino',
          mimeType: 'text/plain',
          sizeBytes: 24,
        },
        submittedAt: now,
        student: {
          id: 'student-1',
          login: 'alisa.student',
          firstName: 'Алиса',
          lastName: 'Иванова',
        },
        review: null,
      });

      const result = await useCase.execute(student, 'assign-1', {
        answerText: '',
        fileId: 'file-1',
      });

      expect(filesDaoMock.assertFileAttachableByUser).toHaveBeenCalledWith(
        'file-1',
        'student-1',
      );
      expect(daoMock.createNextSubmissionVersion).toHaveBeenCalledWith(
        'assign-1',
        'student-1',
        '',
        'file-1',
      );
      expect(result.file?.originalName).toBe('sketch.ino');
    });

    it('propagates ConflictException when latest submission awaits review', async () => {
      daoMock.findAssignmentById.mockResolvedValue({
        id: 'assign-1',
        groupId: 'group-1',
        publishedAt: new Date(),
        lesson: { publishedAt: new Date() },
      });
      daoMock.findStudentGroupIds.mockResolvedValue(['group-1']);
      daoMock.createNextSubmissionVersion.mockRejectedValue(
        new ConflictException('Already submitted'),
      );

      await expect(
        useCase.execute(student, 'assign-1', { answerText: 'My answer' }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('ListTeacherReviewQueueUseCase & ReviewSubmissionUseCase', () => {
    const queueUseCase = new ListTeacherReviewQueueUseCase(dao);
    const reviewUseCase = new ReviewSubmissionUseCase(dao);

    it('maps teacher review queue items', async () => {
      const now = new Date();
      daoMock.findTeacherAssignments.mockResolvedValue([
        { courseId: 'course-1', groupId: 'group-1' },
      ]);
      daoMock.findTeacherReviewQueue.mockResolvedValue([
        {
          id: 'sub-1',
          version: 1,
          status: SubmissionStatus.SUBMITTED,
          answerText: 'Answer',
          submittedAt: now,
          student: {
            id: 'student-1',
            login: 'alisa.student',
            firstName: 'Алиса',
            lastName: 'Иванова',
          },
          review: null,
          assignment: {
            id: 'assign-1',
            title: 'HW 1',
            group: { id: 'group-1', name: 'Lab 1' },
            lesson: {
              id: 'lesson-1',
              title: 'Lesson 1',
              course: { id: 'course-1', title: 'Arduino' },
            },
          },
        },
      ]);

      const result = await queueUseCase.execute(teacher, {
        status: 'SUBMITTED',
      });

      expect(result).toHaveLength(1);
      expect(result[0]?.submissionId).toBe('sub-1');
    });

    it('forbids review by teacher outside course and group scope', async () => {
      daoMock.findSubmissionWithContext.mockResolvedValue({
        id: 'sub-1',
        assignment: {
          id: 'assign-1',
          groupId: 'group-1',
          lesson: { courseId: 'course-1' },
        },
      });
      daoMock.findTeacherAssignment.mockResolvedValue(null);

      await expect(
        reviewUseCase.execute(teacher, 'sub-1', {
          decision: 'APPROVED',
          comment: 'Good job',
        }),
      ).rejects.toThrow(ForbiddenException);
    });

    it('reviews submission and returns updated status with review', async () => {
      const now = new Date();
      daoMock.findSubmissionWithContext.mockResolvedValue({
        id: 'sub-1',
        assignment: {
          id: 'assign-1',
          groupId: 'group-1',
          lesson: { courseId: 'course-1' },
        },
      });
      daoMock.findTeacherAssignment.mockResolvedValue({ id: 'ta-1' });
      daoMock.reviewSubmission.mockResolvedValue({
        id: 'sub-1',
        assignmentId: 'assign-1',
        version: 1,
        status: SubmissionStatus.APPROVED,
        answerText: 'Answer',
        submittedAt: now,
        student: {
          id: 'student-1',
          login: 'alisa.student',
          firstName: 'Алиса',
          lastName: 'Иванова',
        },
        review: {
          id: 'rev-1',
          teacherId: 'teacher-1',
          decision: ReviewDecision.APPROVED,
          comment: 'Great!',
          reviewedAt: now,
        },
      });

      const result = await reviewUseCase.execute(teacher, 'sub-1', {
        decision: 'APPROVED',
        comment: 'Great!',
      });

      expect(result.status).toBe(SubmissionStatus.APPROVED);
      expect(result.review?.decision).toBe(ReviewDecision.APPROVED);
    });
  });
});
