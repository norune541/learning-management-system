import { ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { RegisterDto } from '@ktech/shared';
import { UserRole } from '../../../generated/prisma/enums.js';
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
    login: 'user@example.com',
    email: 'user@example.com',
    passwordHash: 'hashed-password',
    role: UserRole.STUDENT,
    active: true,
    firstName: 'John',
    lastName: 'Doe',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const findUserByEmail = vi.fn();
  const findUserByLogin = vi.fn();
  const createUser = vi.fn();
  const signAsync = vi.fn();

  const useCase = new RegisterUseCase(
    { findUserByEmail, findUserByLogin, createUser } as unknown as UserDao,
    { signAsync } as unknown as JwtService,
  );

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('creates student user using lowercased email as default login and returns token', async () => {
    const input: RegisterDto = {
      email: 'USER@example.com',
      password: 'password123',
      firstName: 'John',
      lastName: 'Doe',
    };

    findUserByEmail.mockResolvedValue(null);
    findUserByLogin.mockResolvedValue(null);
    bcryptMock.hash.mockResolvedValue('hashed-password');
    createUser.mockResolvedValue(user);
    signAsync.mockResolvedValue('access-token');

    const result = await useCase.execute(input);

    expect(findUserByEmail).toHaveBeenCalledWith('user@example.com');
    expect(findUserByLogin).toHaveBeenCalledWith('user@example.com');
    expect(bcryptMock.hash).toHaveBeenCalledWith(input.password, 12);
    expect(createUser).toHaveBeenCalledWith({
      login: 'user@example.com',
      email: 'user@example.com',
      passwordHash: 'hashed-password',
      role: UserRole.STUDENT,
      firstName: input.firstName,
      lastName: input.lastName,
    });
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

  it('uses explicit lowercased login when provided', async () => {
    const input: RegisterDto = {
      login: 'Alisa.Custom',
      email: 'alisa@example.com',
      password: 'password123',
    };

    findUserByEmail.mockResolvedValue(null);
    findUserByLogin.mockResolvedValue(null);
    bcryptMock.hash.mockResolvedValue('hashed-password');
    createUser.mockResolvedValue({ ...user, login: 'alisa.custom' });
    signAsync.mockResolvedValue('access-token');

    await useCase.execute(input);

    expect(findUserByLogin).toHaveBeenCalledWith('alisa.custom');
    expect(createUser).toHaveBeenCalledWith(
      expect.objectContaining({
        login: 'alisa.custom',
        email: 'alisa@example.com',
      }),
    );
  });

  it('throws ConflictException when email already exists', async () => {
    findUserByEmail.mockResolvedValue(user);

    await expect(
      useCase.execute({
        email: 'user@example.com',
        password: 'password123',
      }),
    ).rejects.toThrow(ConflictException);

    expect(findUserByLogin).not.toHaveBeenCalled();
    expect(bcryptMock.hash).not.toHaveBeenCalled();
    expect(createUser).not.toHaveBeenCalled();
    expect(signAsync).not.toHaveBeenCalled();
  });

  it('throws ConflictException when login already exists', async () => {
    findUserByEmail.mockResolvedValue(null);
    findUserByLogin.mockResolvedValue(user);

    await expect(
      useCase.execute({
        login: 'existing.login',
        email: 'new@example.com',
        password: 'password123',
      }),
    ).rejects.toThrow(ConflictException);

    expect(bcryptMock.hash).not.toHaveBeenCalled();
    expect(createUser).not.toHaveBeenCalled();
  });
});
