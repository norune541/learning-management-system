import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiTooManyRequestsResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';

import {
  loginSchema,
  registerSchema,
  type LoginDto,
  type RegisterDto,
} from '@ktech/shared';

import { CurrentUser } from '../../common/auth/current-user.decorator.js';
import type { AuthenticatedUser } from '../../common/types/authenticated-user.js';
import { LoginUseCase } from './use-cases/login.js';
import { RegisterUseCase } from './use-cases/register.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import {
  AuthResponseDto,
  CurrentUserResponseDto,
  LoginRequestDto,
  RegisterRequestDto,
} from './dto/auth.dto.js';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly registerUseCase: RegisterUseCase,
    private readonly loginUseCase: LoginUseCase,
  ) {}

  @Post('register')
  @ApiOperation({ summary: 'Register a starter student account' })
  @ApiBody({ type: RegisterRequestDto })
  @ApiCreatedResponse({
    type: AuthResponseDto,
    description: 'Account created successfully',
  })
  @ApiBadRequestResponse({ description: 'Request body failed validation' })
  @ApiConflictResponse({
    description: 'An account with this login or email already exists',
  })
  register(@Body({ schema: registerSchema }) body: RegisterDto) {
    return this.registerUseCase.execute(body);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiOperation({ summary: 'Sign in with login or email and password' })
  @ApiBody({ type: LoginRequestDto })
  @ApiOkResponse({ type: AuthResponseDto, description: 'Login successful' })
  @ApiBadRequestResponse({ description: 'Request body failed validation' })
  @ApiUnauthorizedResponse({ description: 'Invalid login or password' })
  @ApiTooManyRequestsResponse({
    description: 'Too many login attempts, please try again later',
  })
  login(@Body({ schema: loginSchema }) body: LoginDto) {
    return this.loginUseCase.execute(body);
  }

  @Get('me')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get authenticated user profile and role' })
  @ApiOkResponse({
    type: CurrentUserResponseDto,
    description: 'Authenticated user',
  })
  @ApiUnauthorizedResponse({ description: 'Missing or invalid bearer token' })
  @UseGuards(JwtAuthGuard)
  me(@CurrentUser() user: AuthenticatedUser) {
    return user;
  }
}
