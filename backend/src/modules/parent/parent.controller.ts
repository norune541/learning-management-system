import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiForbiddenResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';

import {
  parentProgressQuerySchema,
  type ParentProgressQueryDto,
} from '@ktech/shared';

import { CurrentUser } from '../../common/auth/current-user.decorator.js';
import { Roles } from '../../common/auth/roles.decorator.js';
import { RolesGuard } from '../../common/auth/roles.guard.js';
import { uuidParamSchema } from '../../common/schemas/uuid-param.schema.js';
import type { AuthenticatedUser } from '../../common/types/authenticated-user.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import {
  ParentChildDto,
  ParentChildProgressResponseDto,
} from './dto/parent.dto.js';
import { GetChildProgressUseCase } from './use-cases/get-child-progress.js';
import { ListChildrenUseCase } from './use-cases/list-children.js';

@ApiTags('parent')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Missing or invalid bearer token' })
@ApiForbiddenResponse({
  description: 'Only linked parents can access child progress',
})
@Roles('PARENT')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('parent')
export class ParentController {
  constructor(
    private readonly listChildrenUseCase: ListChildrenUseCase,
    private readonly getChildProgressUseCase: GetChildProgressUseCase,
  ) {}

  @Get('children')
  @ApiOperation({ summary: 'List children linked to the authenticated parent' })
  @ApiOkResponse({ type: [ParentChildDto] })
  listChildren(@CurrentUser() user: AuthenticatedUser) {
    return this.listChildrenUseCase.execute(user);
  }

  @Get('children/:studentId/progress')
  @ApiOperation({
    summary: 'Get read-only homework progress and metrics for a linked child',
  })
  @ApiParam({ name: 'studentId', format: 'uuid' })
  @ApiQuery({ name: 'courseId', required: false, format: 'uuid' })
  @ApiQuery({ name: 'from', required: false, format: 'date-time' })
  @ApiQuery({ name: 'to', required: false, format: 'date-time' })
  @ApiQuery({ name: 'granularity', required: false, enum: ['week', 'month'] })
  @ApiOkResponse({ type: ParentChildProgressResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid studentId or query filters' })
  getChildProgress(
    @CurrentUser() user: AuthenticatedUser,
    @Param('studentId', { schema: uuidParamSchema }) studentId: string,
    @Query({ schema: parentProgressQuerySchema }) query: ParentProgressQueryDto,
  ) {
    return this.getChildProgressUseCase.execute(user, studentId, query);
  }
}
