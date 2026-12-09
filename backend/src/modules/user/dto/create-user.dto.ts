import type { UserRole } from '../../../generated/prisma/enums.js';

export type CreateUser = {
  login: string;
  email?: string;
  passwordHash: string;
  role?: UserRole;
  firstName?: string;
  lastName?: string;
};
