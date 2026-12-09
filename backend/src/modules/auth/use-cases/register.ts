import { ConflictException, Injectable, Optional } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

import type { RegisterDto } from '@ktech/shared';
import { UserRole } from '../../../generated/prisma/enums.js';
import { AuditService } from '../../audit/audit.service.js';
import { UserDao } from '../../user/user.dao.js';
import { buildAuthResponse } from './auth-response.js';

@Injectable()
export class RegisterUseCase {
  constructor(
    private readonly userDao: UserDao,
    private readonly jwt: JwtService,
    @Optional() private readonly audit?: AuditService,
  ) {}

  async execute(input: RegisterDto) {
    const email = input.email.toLowerCase();
    const login = (input.login ?? email).toLowerCase();

    if (
      (await this.userDao.findUserByEmail(email)) ||
      (await this.userDao.findUserByLogin(login))
    ) {
      throw new ConflictException(
        'An account with this login or email already exists',
      );
    }

    const user = await this.userDao.createUser({
      login,
      email,
      passwordHash: await bcrypt.hash(input.password, 12),
      role: UserRole.STUDENT,
      firstName: input.firstName,
      lastName: input.lastName,
    });

    void this.audit?.log({
      actorId: user.id,
      action: 'AUTH_REGISTER',
      entityType: 'User',
      entityId: user.id,
      metadata: { role: user.role },
    });

    return buildAuthResponse(this.jwt, user);
  }
}
