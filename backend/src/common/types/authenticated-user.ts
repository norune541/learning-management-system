import type { UserRoleDto } from '@ktech/shared';

export type AuthenticatedUser = {
  userId: string;
  login: string;
  email: string | null;
  role: UserRoleDto;
};
