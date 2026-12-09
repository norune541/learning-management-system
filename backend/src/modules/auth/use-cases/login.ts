import { Injectable, Optional, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

import type { LoginDto } from '@ktech/shared';
import { AuditService } from '../../audit/audit.service.js';
import { UserDao } from '../../user/user.dao.js';
import { buildAuthResponse } from './auth-response.js';

@Injectable()
export class LoginUseCase {
  constructor(
    private readonly userDao: UserDao,
    private readonly jwt: JwtService,
    @Optional() private readonly audit?: AuditService,
  ) {}

  async execute(input: LoginDto) {
    const identifier = input.login.toLowerCase();
    const user = await this.userDao.findUserByLoginOrEmail(identifier);
    if (
      !user ||
      !user.active ||
      !(await bcrypt.compare(input.password, user.passwordHash))
    ) {
      void this.audit?.log({
        actorId: user?.id,
        action: 'AUTH_LOGIN',
        entityType: 'User',
        entityId: user?.id,
        outcome: 'DENIED',
      });
      throw new UnauthorizedException('Invalid login or password');
    }

    void this.audit?.log({
      actorId: user.id,
      action: 'AUTH_LOGIN',
      entityType: 'User',
      entityId: user.id,
      metadata: { role: user.role },
    });

    return buildAuthResponse(this.jwt, user);
  }
}
