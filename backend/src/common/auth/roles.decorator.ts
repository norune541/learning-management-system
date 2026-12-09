import { SetMetadata } from '@nestjs/common';
import type { UserRoleDto } from '@ktech/shared';

export const ROLES_KEY = 'roles';

export const Roles = (...roles: UserRoleDto[]) => SetMetadata(ROLES_KEY, roles);
