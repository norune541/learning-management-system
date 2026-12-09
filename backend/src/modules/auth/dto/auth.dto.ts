import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type { UserRoleDto } from '@ktech/shared';

const USER_ROLES: UserRoleDto[] = ['STUDENT', 'TEACHER', 'PARENT'];

export class RegisterRequestDto {
  @ApiPropertyOptional({
    example: 'alisa.student',
    minLength: 3,
    maxLength: 80,
  })
  login?: string;

  @ApiProperty({
    example: 'user@example.com',
    maxLength: 254,
    format: 'email',
  })
  email!: string;

  @ApiProperty({
    example: 'strong-password',
    minLength: 8,
    maxLength: 72,
    format: 'password',
  })
  password!: string;

  @ApiPropertyOptional({ example: 'Алиса', maxLength: 80 })
  firstName?: string;

  @ApiPropertyOptional({ example: 'Иванова', maxLength: 80 })
  lastName?: string;
}

export class LoginRequestDto {
  @ApiProperty({
    example: 'alisa.student',
    description: 'User login or email',
    minLength: 1,
    maxLength: 254,
  })
  login!: string;

  @ApiProperty({
    example: 'demo-pass-123',
    minLength: 1,
    maxLength: 72,
    format: 'password',
  })
  password!: string;
}

export class AuthUserResponseDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  id!: string;

  @ApiProperty({ example: 'alisa.student' })
  login!: string;

  @ApiProperty({
    type: String,
    example: 'alisa@kidsintech.local',
    format: 'email',
    nullable: true,
  })
  email!: string | null;

  @ApiProperty({ enum: USER_ROLES, example: 'STUDENT' })
  role!: UserRoleDto;

  @ApiProperty({ example: true })
  active!: boolean;

  @ApiProperty({ type: String, example: 'Алиса', nullable: true })
  firstName!: string | null;

  @ApiProperty({ type: String, example: 'Иванова', nullable: true })
  lastName!: string | null;

  @ApiProperty({ example: '2026-12-01T10:00:00.000Z', format: 'date-time' })
  createdAt!: Date;

  @ApiProperty({ example: '2026-12-01T10:00:00.000Z', format: 'date-time' })
  updatedAt!: Date;
}

export class AuthResponseDto {
  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' })
  accessToken!: string;

  @ApiProperty({ type: AuthUserResponseDto })
  user!: AuthUserResponseDto;
}

export class CurrentUserResponseDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  userId!: string;

  @ApiProperty({ example: 'alisa.student' })
  login!: string;

  @ApiProperty({
    type: String,
    example: 'alisa@kidsintech.local',
    format: 'email',
    nullable: true,
  })
  email!: string | null;

  @ApiProperty({ enum: USER_ROLES, example: 'STUDENT' })
  role!: UserRoleDto;
}
