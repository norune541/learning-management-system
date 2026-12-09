import { ConflictException, Injectable } from '@nestjs/common';
import { isPrismaUniqueConstraintError } from '../../common/prisma/prisma-errors.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { CreateUser } from './dto/create-user.dto.js';

@Injectable()
export class UserDao {
  constructor(private readonly prisma: PrismaService) {}

  async createUser(input: CreateUser) {
    try {
      return await this.prisma.user.create({ data: input });
    } catch (error) {
      if (isPrismaUniqueConstraintError(error)) {
        throw new ConflictException(
          'An account with this login or email already exists',
        );
      }
      throw error;
    }
  }

  findUserByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }

  findUserByLogin(login: string) {
    return this.prisma.user.findUnique({
      where: { login },
    });
  }

  findUserByLoginOrEmail(identifier: string) {
    return this.prisma.user.findFirst({
      where: {
        OR: [{ login: identifier }, { email: identifier }],
      },
    });
  }

  findUserById(id: string) {
    return this.prisma.user.findUnique({ where: { id } });
  }
}
