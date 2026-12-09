import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';

import {
  createLessonSchema,
  createMaterialSchema,
  updateLessonSchema,
  updateMaterialSchema,
  type CreateLessonDto,
  type CreateMaterialDto,
  type UpdateLessonDto,
  type UpdateMaterialDto,
} from '@ktech/shared';

import { CurrentUser } from '../../common/auth/current-user.decorator.js';
import { Roles } from '../../common/auth/roles.decorator.js';
import { RolesGuard } from '../../common/auth/roles.guard.js';
import { uuidParamSchema } from '../../common/schemas/uuid-param.schema.js';
import type { AuthenticatedUser } from '../../common/types/authenticated-user.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import {
  CourseGroupDto,
  CourseSummaryDto,
  CreateLessonRequestDto,
  CreateMaterialRequestDto,
  LessonDetailsDto,
  LessonSummaryDto,
  MaterialDto,
  UpdateLessonRequestDto,
  UpdateMaterialRequestDto,
} from './dto/learning.dto.js';
import { CreateLessonUseCase } from './use-cases/create-lesson.js';
import { CreateMaterialUseCase } from './use-cases/create-material.js';
import { GetLessonDetailsUseCase } from './use-cases/get-lesson-details.js';
import { ListCourseGroupsUseCase } from './use-cases/list-course-groups.js';
import { ListCourseLessonsUseCase } from './use-cases/list-course-lessons.js';
import { ListCoursesUseCase } from './use-cases/list-courses.js';
import { UpdateLessonUseCase } from './use-cases/update-lesson.js';
import { UpdateMaterialUseCase } from './use-cases/update-material.js';

@ApiTags('learning')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Missing or invalid bearer token' })
@ApiForbiddenResponse({ description: 'Insufficient role or resource access' })
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('learning')
export class LearningController {
  constructor(
    private readonly listCoursesUseCase: ListCoursesUseCase,
    private readonly listCourseGroupsUseCase: ListCourseGroupsUseCase,
    private readonly listCourseLessonsUseCase: ListCourseLessonsUseCase,
    private readonly getLessonDetailsUseCase: GetLessonDetailsUseCase,
    private readonly createLessonUseCase: CreateLessonUseCase,
    private readonly updateLessonUseCase: UpdateLessonUseCase,
    private readonly createMaterialUseCase: CreateMaterialUseCase,
    private readonly updateMaterialUseCase: UpdateMaterialUseCase,
  ) {}

  @Get('courses')
  @Roles('STUDENT', 'TEACHER')
  @ApiOperation({ summary: 'List courses accessible to the authenticated user' })
  @ApiOkResponse({ type: [CourseSummaryDto] })
  listCourses(@CurrentUser() user: AuthenticatedUser) {
    return this.listCoursesUseCase.execute(user);
  }

  @Get('courses/:courseId/groups')
  @Roles('TEACHER')
  @ApiOperation({
    summary: 'List groups assigned to the teacher for a course',
  })
  @ApiParam({ name: 'courseId', format: 'uuid' })
  @ApiOkResponse({ type: [CourseGroupDto] })
  @ApiBadRequestResponse({ description: 'Invalid courseId UUID' })
  listCourseGroups(
    @CurrentUser() user: AuthenticatedUser,
    @Param('courseId', { schema: uuidParamSchema }) courseId: string,
  ) {
    return this.listCourseGroupsUseCase.execute(user, courseId);
  }

  @Get('courses/:courseId/lessons')
  @Roles('STUDENT', 'TEACHER')
  @ApiOperation({ summary: 'List lessons for a course' })
  @ApiParam({ name: 'courseId', format: 'uuid' })
  @ApiOkResponse({ type: [LessonSummaryDto] })
  @ApiBadRequestResponse({ description: 'Invalid courseId UUID' })
  listCourseLessons(
    @CurrentUser() user: AuthenticatedUser,
    @Param('courseId', { schema: uuidParamSchema }) courseId: string,
  ) {
    return this.listCourseLessonsUseCase.execute(user, courseId);
  }

  @Get('lessons/:lessonId')
  @Roles('STUDENT', 'TEACHER')
  @ApiOperation({
    summary: 'Get lesson details with visible materials and assignments',
  })
  @ApiParam({ name: 'lessonId', format: 'uuid' })
  @ApiOkResponse({ type: LessonDetailsDto })
  @ApiBadRequestResponse({ description: 'Invalid lessonId UUID' })
  @ApiNotFoundResponse({ description: 'Lesson not found' })
  getLessonDetails(
    @CurrentUser() user: AuthenticatedUser,
    @Param('lessonId', { schema: uuidParamSchema }) lessonId: string,
  ) {
    return this.getLessonDetailsUseCase.execute(user, lessonId);
  }

  @Post('lessons')
  @Roles('TEACHER')
  @ApiOperation({ summary: 'Create a lesson in an assigned course' })
  @ApiBody({ type: CreateLessonRequestDto })
  @ApiCreatedResponse({ type: LessonSummaryDto })
  @ApiBadRequestResponse({ description: 'Request body failed validation' })
  createLesson(
    @CurrentUser() user: AuthenticatedUser,
    @Body({ schema: createLessonSchema }) body: CreateLessonDto,
  ) {
    return this.createLessonUseCase.execute(user, body);
  }

  @Patch('lessons/:lessonId')
  @Roles('TEACHER')
  @ApiOperation({ summary: 'Update or publish an existing lesson' })
  @ApiParam({ name: 'lessonId', format: 'uuid' })
  @ApiBody({ type: UpdateLessonRequestDto })
  @ApiOkResponse({ type: LessonSummaryDto })
  @ApiBadRequestResponse({ description: 'Invalid lessonId or request body' })
  @ApiNotFoundResponse({ description: 'Lesson not found' })
  updateLesson(
    @CurrentUser() user: AuthenticatedUser,
    @Param('lessonId', { schema: uuidParamSchema }) lessonId: string,
    @Body({ schema: updateLessonSchema }) body: UpdateLessonDto,
  ) {
    return this.updateLessonUseCase.execute(user, lessonId, body);
  }

  @Post('lessons/:lessonId/materials')
  @Roles('TEACHER')
  @ApiOperation({ summary: 'Create a learning material for a lesson' })
  @ApiParam({ name: 'lessonId', format: 'uuid' })
  @ApiBody({ type: CreateMaterialRequestDto })
  @ApiCreatedResponse({ type: MaterialDto })
  @ApiBadRequestResponse({ description: 'Invalid lessonId or request body' })
  @ApiNotFoundResponse({ description: 'Lesson not found' })
  createMaterial(
    @CurrentUser() user: AuthenticatedUser,
    @Param('lessonId', { schema: uuidParamSchema }) lessonId: string,
    @Body({ schema: createMaterialSchema }) body: CreateMaterialDto,
  ) {
    return this.createMaterialUseCase.execute(user, lessonId, body);
  }

  @Patch('materials/:materialId')
  @Roles('TEACHER')
  @ApiOperation({ summary: 'Update or publish an existing learning material' })
  @ApiParam({ name: 'materialId', format: 'uuid' })
  @ApiBody({ type: UpdateMaterialRequestDto })
  @ApiOkResponse({ type: MaterialDto })
  @ApiBadRequestResponse({ description: 'Invalid materialId or request body' })
  @ApiNotFoundResponse({ description: 'Material not found' })
  updateMaterial(
    @CurrentUser() user: AuthenticatedUser,
    @Param('materialId', { schema: uuidParamSchema }) materialId: string,
    @Body({ schema: updateMaterialSchema }) body: UpdateMaterialDto,
  ) {
    return this.updateMaterialUseCase.execute(user, materialId, body);
  }
}
