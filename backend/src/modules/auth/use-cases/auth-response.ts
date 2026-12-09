import type { JwtService } from '@nestjs/jwt';
import type { UserRoleDto } from '@ktech/shared';

type AuthUserRecord = {
  id: string;
  login: string;
  email: string | null;
  role: UserRoleDto;
  active: boolean;
  firstName: string | null;
  lastName: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export async function buildAuthResponse(jwt: JwtService, user: AuthUserRecord) {
  const accessToken = await jwt.signAsync({
    sub: user.id,
    login: user.login,
    role: user.role,
  });

  return {
    accessToken,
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
  };
}
