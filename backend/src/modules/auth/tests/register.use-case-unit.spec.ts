import { ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { RegisterDto } from '@ktech/shared';
import { UserDao } from '../../user/user.dao.js';
import { RegisterUseCase } from '../use-cases/register.js';

const bcryptMock = vi.hoisted(() => ({
  compare: vi.fn(),
  hash: vi.fn(),
}));

vi.mock('bcrypt', () => ({
  ...bcryptMock,
  default: bcryptMock,
}));

describe('RegisterUseCase', () => {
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
  const createUser = vi.fn();
  const signAsync = vi.fn();

  const useCase = new RegisterUseCase(
    { findUserByEmail, createUser } as unknown as UserDao,
    { signAsync } as unknown as JwtService,
  );

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should create user and return access token', async () => {
    const input: RegisterDto = {
      email: 'USER@example.com',
      password: 'password123',
      firstName: 'John',
      lastName: 'Doe',
    };

    findUserByEmail.mockResolvedValue(null);
    bcryptMock.hash.mockResolvedValue('hashed-password');
    createUser.mockResolvedValue(user);
    signAsync.mockResolvedValue('access-token');

    const result = await useCase.execute(input);

    expect(findUserByEmail).toHaveBeenCalledWith('user@example.com');
    expect(bcryptMock.hash).toHaveBeenCalledWith(input.password, 12);
    expect(createUser).toHaveBeenCalledWith({
      email: 'user@example.com',
      passwordHash: 'hashed-password',
      firstName: input.firstName,
      lastName: input.lastName,
    });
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

  it('should throw ConflictException when user already exists', async () => {
    findUserByEmail.mockResolvedValue(user);

    await expect(
      useCase.execute({
        email: 'user@example.com',
        password: 'password123',
      }),
    ).rejects.toThrow(ConflictException);

    expect(bcryptMock.hash).not.toHaveBeenCalled();
    expect(createUser).not.toHaveBeenCalled();
    expect(signAsync).not.toHaveBeenCalled();
  });
});
