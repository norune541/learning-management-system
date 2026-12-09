import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { UpdateMaterialDto } from '@ktech/shared';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.js';
import { FilesDao } from '../../files/files.dao.js';
import type { MaterialDto } from '../dto/learning.dto.js';
import { LearningDao } from '../learning.dao.js';

@Injectable()
export class UpdateMaterialUseCase {
  constructor(
    private readonly learningDao: LearningDao,
    private readonly filesDao: FilesDao,
  ) {}

  async execute(
    user: AuthenticatedUser,
    materialId: string,
    input: UpdateMaterialDto,
  ): Promise<MaterialDto> {
    const material = await this.learningDao.findMaterialById(materialId);
    if (!material) {
      throw new NotFoundException('Material not found');
    }

    const assignments = await this.learningDao.findTeacherAssignments(
      user.userId,
    );
    const teachesCourse = assignments.some(
      (item) => item.courseId === material.lesson.courseId,
    );
    if (!teachesCourse || material.ownerId !== user.userId) {
      throw new ForbiddenException('You cannot modify this material');
    }

    if (
      input.fileId !== undefined &&
      input.fileId !== null &&
      input.fileId !== material.fileId
    ) {
      await this.filesDao.assertFileAttachableByUser(input.fileId, user.userId);
    }

    let publishedAt: Date | null | undefined;
    if (input.publish === true) {
      publishedAt = material.publishedAt ?? new Date();
    } else if (input.publish === false) {
      publishedAt = null;
    }

    return this.learningDao.updateMaterial(materialId, {
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.content !== undefined ? { content: input.content } : {}),
      ...(input.fileId !== undefined ? { fileId: input.fileId } : {}),
      ...(publishedAt !== undefined ? { publishedAt } : {}),
    });
  }
}
