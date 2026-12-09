import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { CreateMaterialDto } from '@ktech/shared';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.js';
import type { MaterialDto } from '../dto/learning.dto.js';
import { LearningDao } from '../learning.dao.js';

@Injectable()
export class CreateMaterialUseCase {
  constructor(private readonly learningDao: LearningDao) {}

  async execute(
    user: AuthenticatedUser,
    lessonId: string,
    input: CreateMaterialDto,
  ): Promise<MaterialDto> {
    const lesson = await this.learningDao.findLessonById(lessonId);
    if (!lesson) {
      throw new NotFoundException('Lesson not found');
    }

    const assignments = await this.learningDao.findTeacherAssignments(
      user.userId,
    );
    if (!assignments.some((item) => item.courseId === lesson.courseId)) {
      throw new ForbiddenException('You are not assigned to this course');
    }

    return this.learningDao.createMaterial({
      lessonId,
      ownerId: user.userId,
      title: input.title,
      content: input.content,
      publishedAt: input.publish ? new Date() : null,
    });
  }
}
