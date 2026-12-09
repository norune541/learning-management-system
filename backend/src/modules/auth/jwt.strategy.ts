import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { env } from '../../config/env.js';
import type { AuthenticatedUser } from '../../common/types/authenticated-user.js';
import { UserDao } from '../user/user.dao.js';

type JwtPayload = { sub: string; login: string; role: string };

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly userDao: UserDao) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: env.JWT_SECRET,
    });
  }

  async validate(payload: JwtPayload): Promise<AuthenticatedUser> {
    const user = await this.userDao.findUserById(payload.sub);
    if (!user || !user.active) {
      throw new UnauthorizedException('User account is inactive or missing');
    }

    return {
      userId: user.id,
      login: user.login,
      email: user.email,
      role: user.role,
    };
  }
}
