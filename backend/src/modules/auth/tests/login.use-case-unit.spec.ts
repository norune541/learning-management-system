import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { LoginDto } from '@ktech/shared';
import { UserRole } from '../../../generated/prisma/enums.js';
import { UserDao } from '../../user/user.dao.js';
import { LoginUseCase } from '../use-cases/login.js';

const bcryptMock = vi.hoisted(() => ({
  compare: vi.fn(),
  hash: vi.fn(),
}));

vi.mock('bcrypt', () => ({
  ...bcryptMock,
  default: bcryptMock,
}));

describe('LoginUseCase', () => {
  const user = {
    id: 'user-id',
    login: 'alisa.student',
    email: 'alisa@kidsintech.local',
    passwordHash: 'hashed-password',
    role: UserRole.STUDENT,
    active: true,
    firstName: 'Алиса',
    lastName: 'Иванова',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const findUserByLoginOrEmail = vi.fn();
  const signAsync = vi.fn();

  const useCase = new LoginUseCase(
    { findUserByLoginOrEmail } as unknown as UserDao,
    { signAsync } as unknown as JwtService,
  );

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns access token and user when credentials are valid', async () => {
    const input: LoginDto = {
      login: 'Alisa.Student',
      password: 'password123',
    };

    findUserByLoginOrEmail.mockResolvedValue(user);
    bcryptMock.compare.mockResolvedValue(true);
    signAsync.mockResolvedValue('access-token');

    const result = await useCase.execute(input);

    expect(findUserByLoginOrEmail).toHaveBeenCalledWith('alisa.student');
    expect(bcryptMock.compare).toHaveBeenCalledWith(
      input.password,
      user.passwordHash,
    );
    expect(signAsync).toHaveBeenCalledWith({
      sub: user.id,
      login: user.login,
      role: user.role,
    });
    expect(result).toEqual({
      accessToken: 'access-token',
      user: {
        id: user.id,
        login: user.login,
        email: user.email,
        role: user.role,
        active: user.active,
        firstName: user.firstName,
        lastName: user.lastName,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    });
  });

  it('throws UnauthorizedException when user does not exist', async () => {
    findUserByLoginOrEmail.mockResolvedValue(null);

    await expect(
      useCase.execute({
        login: 'missing.user',
        password: 'password123',
      }),
    ).rejects.toThrow(UnauthorizedException);

    expect(bcryptMock.compare).not.toHaveBeenCalled();
    expect(signAsync).not.toHaveBeenCalled();
  });

  it('throws UnauthorizedException when user is inactive', async () => {
    findUserByLoginOrEmail.mockResolvedValue({ ...user, active: false });

    await expect(
      useCase.execute({
        login: 'alisa.student',
        password: 'password123',
      }),
    ).rejects.toThrow(UnauthorizedException);

    expect(bcryptMock.compare).not.toHaveBeenCalled();
    expect(signAsync).not.toHaveBeenCalled();
  });

  it('throws UnauthorizedException when password is invalid', async () => {
    findUserByLoginOrEmail.mockResolvedValue(user);
    bcryptMock.compare.mockResolvedValue(false);

    await expect(
      useCase.execute({
        login: 'alisa.student',
        password: 'wrong-password',
      }),
    ).rejects.toThrow(UnauthorizedException);

    expect(signAsync).not.toHaveBeenCalled();
  });
});
