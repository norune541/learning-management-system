import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { FilesModule } from '../files/files.module.js';
import { LearningController } from './learning.controller.js';
import { LearningDao } from './learning.dao.js';
import { CreateLessonUseCase } from './use-cases/create-lesson.js';
import { CreateMaterialUseCase } from './use-cases/create-material.js';
import { GetLessonDetailsUseCase } from './use-cases/get-lesson-details.js';
import { ListCourseGroupsUseCase } from './use-cases/list-course-groups.js';
import { ListCourseLessonsUseCase } from './use-cases/list-course-lessons.js';
import { ListCoursesUseCase } from './use-cases/list-courses.js';
import { UpdateLessonUseCase } from './use-cases/update-lesson.js';
import { UpdateMaterialUseCase } from './use-cases/update-material.js';

@Module({
  imports: [AuthModule, FilesModule],
  controllers: [LearningController],
  providers: [
    LearningDao,
    ListCoursesUseCase,
    ListCourseGroupsUseCase,
    ListCourseLessonsUseCase,
    GetLessonDetailsUseCase,
    CreateLessonUseCase,
    UpdateLessonUseCase,
    CreateMaterialUseCase,
    UpdateMaterialUseCase,
  ],
})
export class LearningModule {}
