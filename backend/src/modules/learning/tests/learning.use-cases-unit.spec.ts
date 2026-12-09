import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.js';
import { CourseSlug } from '../../../generated/prisma/enums.js';
import { FilesDao } from '../../files/files.dao.js';
import { LearningDao } from '../learning.dao.js';
import { CreateLessonUseCase } from '../use-cases/create-lesson.js';
import { CreateMaterialUseCase } from '../use-cases/create-material.js';
import { GetLessonDetailsUseCase } from '../use-cases/get-lesson-details.js';
import { ListCourseGroupsUseCase } from '../use-cases/list-course-groups.js';
import { ListCourseLessonsUseCase } from '../use-cases/list-course-lessons.js';
import { ListCoursesUseCase } from '../use-cases/list-courses.js';
import { UpdateLessonUseCase } from '../use-cases/update-lesson.js';
import { UpdateMaterialUseCase } from '../use-cases/update-material.js';

describe('Learning use cases', () => {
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

  const daoMock = {
    findStudentGroupIds: vi.fn(),
    findTeacherAssignments: vi.fn(),
    findTeacherCourseGroups: vi.fn(),
    findCourseIdsForGroups: vi.fn(),
    findCoursesByIds: vi.fn(),
    findLessonsByCourseId: vi.fn(),
    findLessonById: vi.fn(),
    findMaterialsByLessonId: vi.fn(),
    findAssignmentsByLessonAndGroups: vi.fn(),
    createLesson: vi.fn(),
    updateLesson: vi.fn(),
    createMaterial: vi.fn(),
    findMaterialById: vi.fn(),
    updateMaterial: vi.fn(),
  };

  const dao = daoMock as unknown as LearningDao;
  const filesDaoMock = {
    assertFileAttachableByUser: vi.fn(),
  };
  const filesDao = filesDaoMock as unknown as FilesDao;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('ListCoursesUseCase', () => {
    const useCase = new ListCoursesUseCase(dao);

    it('lists courses with published-only lesson count for students', async () => {
      daoMock.findStudentGroupIds.mockResolvedValue(['group-1']);
      daoMock.findCourseIdsForGroups.mockResolvedValue(['course-1']);
      daoMock.findCoursesByIds.mockResolvedValue([
        {
          id: 'course-1',
          slug: CourseSlug.ARDUINO,
          title: 'Arduino',
          description: 'Desc',
          accentColor: '#E3E8FF',
          iconName: 'cpu',
          _count: { lessons: 2 },
        },
      ]);

      const result = await useCase.execute(student);

      expect(daoMock.findCoursesByIds).toHaveBeenCalledWith(['course-1'], true);
      expect(result).toEqual([
        {
          id: 'course-1',
          slug: CourseSlug.ARDUINO,
          title: 'Arduino',
          description: 'Desc',
          accentColor: '#E3E8FF',
          iconName: 'cpu',
          lessonsCount: 2,
        },
      ]);
    });

    it('deduplicates courseIds for teachers across multiple groups', async () => {
      daoMock.findTeacherAssignments.mockResolvedValue([
        { courseId: 'course-1', groupId: 'group-1' },
        { courseId: 'course-1', groupId: 'group-2' },
      ]);
      daoMock.findCoursesByIds.mockResolvedValue([]);

      await useCase.execute(teacher);

      expect(daoMock.findCoursesByIds).toHaveBeenCalledWith(['course-1'], false);
    });

    it('rejects parent role', async () => {
      await expect(useCase.execute(parent)).rejects.toThrow(ForbiddenException);
    });
  });

  describe('ListCourseGroupsUseCase', () => {
    const useCase = new ListCourseGroupsUseCase(dao);

    it('returns teacher groups for assigned course', async () => {
      daoMock.findTeacherCourseGroups.mockResolvedValue([
        { id: 'group-1', name: 'Лаборатория 1' },
      ]);

      const result = await useCase.execute(teacher, 'course-1');

      expect(result).toEqual([{ id: 'group-1', name: 'Лаборатория 1' }]);
    });

    it('throws ForbiddenException when teacher has no groups in course', async () => {
      daoMock.findTeacherCourseGroups.mockResolvedValue([]);

      await expect(useCase.execute(teacher, 'course-1')).rejects.toThrow(
        ForbiddenException,
      );
    });
  });

  describe('ListCourseLessonsUseCase', () => {
    const useCase = new ListCourseLessonsUseCase(dao);

    it('denies student access to unassigned course', async () => {
      daoMock.findStudentGroupIds.mockResolvedValue(['group-1']);
      daoMock.findCourseIdsForGroups.mockResolvedValue(['other-course']);

      await expect(useCase.execute(student, 'course-1')).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('returns all lessons for assigned teacher', async () => {
      const now = new Date();
      daoMock.findTeacherAssignments.mockResolvedValue([
        { courseId: 'course-1', groupId: 'group-1' },
      ]);
      daoMock.findLessonsByCourseId.mockResolvedValue([
        {
          id: 'lesson-1',
          courseId: 'course-1',
          title: 'Lesson 1',
          summary: 'Summary',
          orderIndex: 1,
          publishedAt: now,
        },
      ]);

      const result = await useCase.execute(teacher, 'course-1');

      expect(daoMock.findLessonsByCourseId).toHaveBeenCalledWith(
        'course-1',
        false,
      );
      expect(result).toHaveLength(1);
    });
  });

  describe('GetLessonDetailsUseCase', () => {
    const useCase = new GetLessonDetailsUseCase(dao);

    it('throws NotFoundException for unpublished lesson when requested by student', async () => {
      daoMock.findLessonById.mockResolvedValue({
        id: 'lesson-1',
        courseId: 'course-1',
        title: 'Draft',
        summary: 'Summary',
        orderIndex: 1,
        publishedAt: null,
        course: { id: 'course-1', title: 'Arduino' },
      });

      await expect(useCase.execute(student, 'lesson-1')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('returns published materials and assignments for enrolled student', async () => {
      const now = new Date();
      daoMock.findLessonById.mockResolvedValue({
        id: 'lesson-1',
        courseId: 'course-1',
        title: 'Lesson 1',
        summary: 'Summary',
        orderIndex: 1,
        publishedAt: now,
        course: { id: 'course-1', title: 'Arduino' },
      });
      daoMock.findStudentGroupIds.mockResolvedValue(['group-1']);
      daoMock.findCourseIdsForGroups.mockResolvedValue(['course-1']);
      daoMock.findMaterialsByLessonId.mockResolvedValue([]);
      daoMock.findAssignmentsByLessonAndGroups.mockResolvedValue([]);

      const result = await useCase.execute(student, 'lesson-1');

      expect(daoMock.findMaterialsByLessonId).toHaveBeenCalledWith(
        'lesson-1',
        true,
      );
      expect(daoMock.findAssignmentsByLessonAndGroups).toHaveBeenCalledWith(
        'lesson-1',
        ['group-1'],
        true,
      );
      expect(result.courseTitle).toBe('Arduino');
    });
  });

  describe('CreateLessonUseCase & UpdateLessonUseCase', () => {
    const createLesson = new CreateLessonUseCase(dao);
    const updateLesson = new UpdateLessonUseCase(dao);

    it('forbids creating lesson in unassigned course', async () => {
      daoMock.findTeacherAssignments.mockResolvedValue([]);

      await expect(
        createLesson.execute(teacher, {
          courseId: 'course-1',
          title: 'Lesson',
          summary: 'Summary',
          orderIndex: 1,
          publish: false,
        }),
      ).rejects.toThrow(ForbiddenException);
    });

    it('unpublishes lesson when publish is false', async () => {
      const now = new Date();
      daoMock.findLessonById.mockResolvedValue({
        id: 'lesson-1',
        courseId: 'course-1',
        publishedAt: now,
      });
      daoMock.findTeacherAssignments.mockResolvedValue([
        { courseId: 'course-1', groupId: 'group-1' },
      ]);
      daoMock.updateLesson.mockResolvedValue({
        id: 'lesson-1',
        courseId: 'course-1',
        title: 'Updated',
        summary: 'Summary',
        orderIndex: 1,
        publishedAt: null,
      });

      const result = await updateLesson.execute(teacher, 'lesson-1', {
        title: 'Updated',
        publish: false,
      });

      expect(daoMock.updateLesson).toHaveBeenCalledWith('lesson-1', {
        title: 'Updated',
        publishedAt: null,
      });
      expect(result.publishedAt).toBeNull();
    });
  });

  describe('CreateMaterialUseCase & UpdateMaterialUseCase', () => {
    const createMaterial = new CreateMaterialUseCase(dao, filesDao);
    const updateMaterial = new UpdateMaterialUseCase(dao, filesDao);

    it('throws NotFoundException when creating material for missing lesson', async () => {
      daoMock.findLessonById.mockResolvedValue(null);

      await expect(
        createMaterial.execute(teacher, 'lesson-1', {
          title: 'Mat',
          content: 'Body',
          publish: true,
        }),
      ).rejects.toThrow(NotFoundException);
    });

    it('validates file ownership when attaching a file to a material', async () => {
      daoMock.findLessonById.mockResolvedValue({
        id: 'lesson-1',
        courseId: 'course-1',
      });
      daoMock.findTeacherAssignments.mockResolvedValue([
        { courseId: 'course-1', groupId: 'group-1' },
      ]);
      filesDaoMock.assertFileAttachableByUser.mockRejectedValue(
        new ForbiddenException('You can only attach files you uploaded'),
      );

      await expect(
        createMaterial.execute(teacher, 'lesson-1', {
          title: 'Mat',
          content: 'Body',
          fileId: 'file-1',
          publish: true,
        }),
      ).rejects.toThrow(ForbiddenException);
      expect(daoMock.createMaterial).not.toHaveBeenCalled();
    });

    it('forbids updating material owned by another teacher', async () => {
      daoMock.findMaterialById.mockResolvedValue({
        id: 'mat-1',
        ownerId: 'other-teacher',
        publishedAt: null,
        lesson: { id: 'lesson-1', courseId: 'course-1' },
      });
      daoMock.findTeacherAssignments.mockResolvedValue([
        { courseId: 'course-1', groupId: 'group-1' },
      ]);

      await expect(
        updateMaterial.execute(teacher, 'mat-1', { title: 'New' }),
      ).rejects.toThrow(ForbiddenException);
    });
  });
});
