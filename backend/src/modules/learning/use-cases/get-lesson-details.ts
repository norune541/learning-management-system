import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.js';
import type { LessonDetailsDto } from '../dto/learning.dto.js';
import { LearningDao } from '../learning.dao.js';

@Injectable()
export class GetLessonDetailsUseCase {
  constructor(private readonly learningDao: LearningDao) {}

  async execute(
    user: AuthenticatedUser,
    lessonId: string,
  ): Promise<LessonDetailsDto> {
    const lesson = await this.learningDao.findLessonById(lessonId);
    if (!lesson) {
      throw new NotFoundException('Lesson not found');
    }

    let groupIds: string[];
    let publishedOnly = false;

    if (user.role === 'STUDENT') {
      if (!lesson.publishedAt) {
        throw new NotFoundException('Lesson not found');
      }
      groupIds = await this.learningDao.findStudentGroupIds(user.userId);
      const allowedCourseIds =
        await this.learningDao.findCourseIdsForGroups(groupIds);
      if (!allowedCourseIds.includes(lesson.courseId)) {
        throw new ForbiddenException('You do not have access to this lesson');
      }
      publishedOnly = true;
    } else if (user.role === 'TEACHER') {
      const teacherAssignments = await this.learningDao.findTeacherAssignments(
        user.userId,
      );
      groupIds = teacherAssignments
        .filter((item) => item.courseId === lesson.courseId)
        .map((item) => item.groupId);

      if (groupIds.length === 0) {
        throw new ForbiddenException('You are not assigned to this course');
      }
    } else {
      throw new ForbiddenException('Role cannot access lesson details directly');
    }

    const [materials, assignments] = await Promise.all([
      this.learningDao.findMaterialsByLessonId(lesson.id, publishedOnly),
      this.learningDao.findAssignmentsByLessonAndGroups(
        lesson.id,
        groupIds,
        publishedOnly,
      ),
    ]);

    return {
      id: lesson.id,
      courseId: lesson.courseId,
      courseTitle: lesson.course.title,
      title: lesson.title,
      summary: lesson.summary,
      orderIndex: lesson.orderIndex,
      publishedAt: lesson.publishedAt,
      materials: materials.map((material) => ({
        id: material.id,
        lessonId: material.lessonId,
        ownerId: material.ownerId,
        fileId: material.fileId,
        file: material.file,
        title: material.title,
        content: material.content,
        publishedAt: material.publishedAt,
        createdAt: material.createdAt,
        updatedAt: material.updatedAt,
      })),
      assignments: assignments.map((assignment) => ({
        id: assignment.id,
        groupId: assignment.groupId,
        title: assignment.title,
        description: assignment.description,
        dueAt: assignment.dueAt,
        publishedAt: assignment.publishedAt,
      })),
    };
  }
}
