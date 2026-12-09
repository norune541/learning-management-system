import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

import type { LoginDto } from '@ktech/shared';
import { UserDao } from '../../user/user.dao.js';
import { buildAuthResponse } from './auth-response.js';

@Injectable()
export class LoginUseCase {
  constructor(
    private readonly userDao: UserDao,
    private readonly jwt: JwtService,
  ) {}

  async execute(input: LoginDto) {
    const identifier = input.login.toLowerCase();
    const user = await this.userDao.findUserByLoginOrEmail(identifier);
    if (
      !user ||
      !user.active ||
      !(await bcrypt.compare(input.password, user.passwordHash))
    ) {
      throw new UnauthorizedException('Invalid login or password');
    }

    return buildAuthResponse(this.jwt, user);
  }
}
