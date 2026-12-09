import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { LoginDto } from '@ktech/shared';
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
    email: 'user@example.com',
    passwordHash: 'hashed-password',
    firstName: 'John',
    lastName: 'Doe',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const findUserByEmail = vi.fn();
  const signAsync = vi.fn();

  const useCase = new LoginUseCase(
    { findUserByEmail } as unknown as UserDao,
    { signAsync } as unknown as JwtService,
  );

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should return access token and user', async () => {
    const input: LoginDto = {
      email: 'USER@example.com',
      password: 'password123',
    };

    findUserByEmail.mockResolvedValue(user);
    bcryptMock.compare.mockResolvedValue(true);
    signAsync.mockResolvedValue('access-token');

    const result = await useCase.execute(input);

    expect(findUserByEmail).toHaveBeenCalledWith('user@example.com');
    expect(bcryptMock.compare).toHaveBeenCalledWith(
      input.password,
      user.passwordHash,
    );
    expect(signAsync).toHaveBeenCalledWith({
      sub: user.id,
      email: user.email,
    });
    expect(result).toEqual({
      accessToken: 'access-token',
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    });
  });

  it('should throw UnauthorizedException when user does not exist', async () => {
    findUserByEmail.mockResolvedValue(null);

    await expect(
      useCase.execute({
        email: 'user@example.com',
        password: 'password123',
      }),
    ).rejects.toThrow(UnauthorizedException);

    expect(bcryptMock.compare).not.toHaveBeenCalled();
    expect(signAsync).not.toHaveBeenCalled();
  });

  it('should throw UnauthorizedException when password is invalid', async () => {
    findUserByEmail.mockResolvedValue(user);
    bcryptMock.compare.mockResolvedValue(false);

    await expect(
      useCase.execute({
        email: 'user@example.com',
        password: 'wrong-password',
      }),
    ).rejects.toThrow(UnauthorizedException);

    expect(signAsync).not.toHaveBeenCalled();
  });
});
