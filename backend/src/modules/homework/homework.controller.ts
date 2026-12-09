import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';

import {
  createAssignmentSchema,
  createReviewSchema,
  createSubmissionSchema,
  listTeacherReviewQueueQuerySchema,
  updateAssignmentSchema,
  type CreateAssignmentDto,
  type CreateReviewDto,
  type CreateSubmissionDto,
  type ListTeacherReviewQueueQueryDto,
  type UpdateAssignmentDto,
} from '@ktech/shared';

import { CurrentUser } from '../../common/auth/current-user.decorator.js';
import { Roles } from '../../common/auth/roles.decorator.js';
import { RolesGuard } from '../../common/auth/roles.guard.js';
import { uuidParamSchema } from '../../common/schemas/uuid-param.schema.js';
import type { AuthenticatedUser } from '../../common/types/authenticated-user.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import {
  AssignmentDetailsDto,
  AssignmentListItemDto,
  CreateAssignmentRequestDto,
  CreateReviewRequestDto,
  CreateSubmissionRequestDto,
  SubmissionDto,
  TeacherReviewQueueItemDto,
  UpdateAssignmentRequestDto,
} from './dto/homework.dto.js';
import { CreateAssignmentUseCase } from './use-cases/create-assignment.js';
import { GetAssignmentDetailsUseCase } from './use-cases/get-assignment-details.js';
import { ListAssignmentsUseCase } from './use-cases/list-assignments.js';
import { ListTeacherReviewQueueUseCase } from './use-cases/list-teacher-review-queue.js';
import { ReviewSubmissionUseCase } from './use-cases/review-submission.js';
import { SubmitHomeworkUseCase } from './use-cases/submit-homework.js';
import { UpdateAssignmentUseCase } from './use-cases/update-assignment.js';

@ApiTags('homework')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Missing or invalid bearer token' })
@ApiForbiddenResponse({ description: 'Insufficient role or resource access' })
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('homework')
export class HomeworkController {
  constructor(
    private readonly createAssignmentUseCase: CreateAssignmentUseCase,
    private readonly updateAssignmentUseCase: UpdateAssignmentUseCase,
    private readonly listAssignmentsUseCase: ListAssignmentsUseCase,
    private readonly getAssignmentDetailsUseCase: GetAssignmentDetailsUseCase,
    private readonly submitHomeworkUseCase: SubmitHomeworkUseCase,
    private readonly listTeacherReviewQueueUseCase: ListTeacherReviewQueueUseCase,
    private readonly reviewSubmissionUseCase: ReviewSubmissionUseCase,
  ) {}

  @Get('reviews/queue')
  @Roles('TEACHER')
  @ApiOperation({
    summary: 'List homework submissions in the teacher review queue',
  })
  @ApiQuery({ name: 'courseId', required: false, format: 'uuid' })
  @ApiQuery({ name: 'lessonId', required: false, format: 'uuid' })
  @ApiQuery({
    name: 'status',
    required: false,
    enum: ['SUBMITTED', 'APPROVED', 'REVISION_REQUIRED'],
  })
  @ApiOkResponse({ type: [TeacherReviewQueueItemDto] })
  @ApiBadRequestResponse({ description: 'Invalid query filters' })
  listReviewQueue(
    @CurrentUser() user: AuthenticatedUser,
    @Query({ schema: listTeacherReviewQueueQuerySchema })
    query: ListTeacherReviewQueueQueryDto,
  ) {
    return this.listTeacherReviewQueueUseCase.execute(user, query);
  }

  @Post('assignments')
  @Roles('TEACHER')
  @ApiOperation({
    summary: 'Create a homework assignment for a lesson and assigned group',
  })
  @ApiBody({ type: CreateAssignmentRequestDto })
  @ApiCreatedResponse({ type: AssignmentListItemDto })
  @ApiBadRequestResponse({ description: 'Request body failed validation' })
  @ApiNotFoundResponse({ description: 'Lesson not found' })
  createAssignment(
    @CurrentUser() user: AuthenticatedUser,
    @Body({ schema: createAssignmentSchema }) body: CreateAssignmentDto,
  ) {
    return this.createAssignmentUseCase.execute(user, body);
  }

  @Patch('assignments/:assignmentId')
  @Roles('TEACHER')
  @ApiOperation({
    summary: 'Update or publish an existing homework assignment',
  })
  @ApiParam({ name: 'assignmentId', format: 'uuid' })
  @ApiBody({ type: UpdateAssignmentRequestDto })
  @ApiOkResponse({ type: AssignmentListItemDto })
  @ApiBadRequestResponse({
    description: 'Invalid assignmentId or request body',
  })
  @ApiNotFoundResponse({ description: 'Assignment not found' })
  updateAssignment(
    @CurrentUser() user: AuthenticatedUser,
    @Param('assignmentId', { schema: uuidParamSchema }) assignmentId: string,
    @Body({ schema: updateAssignmentSchema }) body: UpdateAssignmentDto,
  ) {
    return this.updateAssignmentUseCase.execute(user, assignmentId, body);
  }

  @Get('assignments')
  @Roles('STUDENT', 'TEACHER')
  @ApiOperation({
    summary: 'List homework assignments visible to the current user',
  })
  @ApiOkResponse({ type: [AssignmentListItemDto] })
  listAssignments(@CurrentUser() user: AuthenticatedUser) {
    return this.listAssignmentsUseCase.execute(user);
  }

  @Get('assignments/:assignmentId')
  @Roles('STUDENT', 'TEACHER')
  @ApiOperation({
    summary: 'Get assignment details and submission version history',
  })
  @ApiParam({ name: 'assignmentId', format: 'uuid' })
  @ApiOkResponse({ type: AssignmentDetailsDto })
  @ApiBadRequestResponse({ description: 'Invalid assignmentId UUID' })
  @ApiNotFoundResponse({ description: 'Assignment not found' })
  getAssignmentDetails(
    @CurrentUser() user: AuthenticatedUser,
    @Param('assignmentId', { schema: uuidParamSchema }) assignmentId: string,
  ) {
    return this.getAssignmentDetailsUseCase.execute(user, assignmentId);
  }

  @Post('assignments/:assignmentId/submissions')
  @Roles('STUDENT')
  @ApiOperation({
    summary: 'Submit homework solution (creates next version on rework)',
  })
  @ApiParam({ name: 'assignmentId', format: 'uuid' })
  @ApiBody({ type: CreateSubmissionRequestDto })
  @ApiCreatedResponse({ type: SubmissionDto })
  @ApiBadRequestResponse({ description: 'Invalid assignmentId or request body' })
  @ApiNotFoundResponse({ description: 'Assignment not found' })
  @ApiConflictResponse({
    description: 'Latest submission is awaiting review or already approved',
  })
  submitHomework(
    @CurrentUser() user: AuthenticatedUser,
    @Param('assignmentId', { schema: uuidParamSchema }) assignmentId: string,
    @Body({ schema: createSubmissionSchema }) body: CreateSubmissionDto,
  ) {
    return this.submitHomeworkUseCase.execute(user, assignmentId, body);
  }

  @Post('submissions/:submissionId/review')
  @Roles('TEACHER')
  @ApiOperation({
    summary: 'Approve or return a submitted homework version with comment',
  })
  @ApiParam({ name: 'submissionId', format: 'uuid' })
  @ApiBody({ type: CreateReviewRequestDto })
  @ApiCreatedResponse({ type: SubmissionDto })
  @ApiBadRequestResponse({ description: 'Invalid submissionId or request body' })
  @ApiNotFoundResponse({ description: 'Submission not found' })
  @ApiConflictResponse({ description: 'Submission is not awaiting review' })
  reviewSubmission(
    @CurrentUser() user: AuthenticatedUser,
    @Param('submissionId', { schema: uuidParamSchema }) submissionId: string,
    @Body({ schema: createReviewSchema }) body: CreateReviewDto,
  ) {
    return this.reviewSubmissionUseCase.execute(user, submissionId, body);
  }
}
