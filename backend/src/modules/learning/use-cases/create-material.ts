import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { CreateMaterialDto } from '@ktech/shared';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.js';
import { FilesDao } from '../../files/files.dao.js';
import type { MaterialDto } from '../dto/learning.dto.js';
import { LearningDao } from '../learning.dao.js';

@Injectable()
export class CreateMaterialUseCase {
  constructor(
    private readonly learningDao: LearningDao,
    private readonly filesDao: FilesDao,
  ) {}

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

    if (input.fileId) {
      await this.filesDao.assertFileAttachableByUser(input.fileId, user.userId);
    }

    return this.learningDao.createMaterial({
      lessonId,
      ownerId: user.userId,
      fileId: input.fileId ?? null,
      title: input.title,
      content: input.content,
      publishedAt: input.publish ? new Date() : null,
    });
  }
}
