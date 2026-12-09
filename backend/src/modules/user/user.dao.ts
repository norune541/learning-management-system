import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { CreateUser } from './dto/create-user.dto.js';

@Injectable()
export class UserDao {
  constructor(private readonly prisma: PrismaService) {}

  createUser(input: CreateUser) {
    return this.prisma.user.create({ data: input });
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
