import {
  type CanActivate,
  type ExecutionContext,
  ForbiddenException,
  Injectable,
  Optional,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { UserRoleDto } from '@ktech/shared';
import { AuditService } from '../../modules/audit/audit.service.js';
import type { AuthenticatedUser } from '../types/authenticated-user.js';
import { ROLES_KEY } from './roles.decorator.js';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    @Optional() private readonly audit?: AuditService,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<UserRoleDto[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const request = context
      .switchToHttp()
      .getRequest<{ user?: AuthenticatedUser; method?: string; url?: string }>();

    if (!request.user || !requiredRoles.includes(request.user.role)) {
      void this.audit?.log({
        actorId: request.user?.userId,
        action: 'ROLE_ACCESS_DENIED',
        entityType: 'Endpoint',
        outcome: 'DENIED',
        metadata: {
          method: request.method ?? 'UNKNOWN',
          path: request.url ?? '',
          requiredRoles,
        },
      });
      throw new ForbiddenException(
        'Insufficient permissions to access this resource',
      );
    }

    return true;
  }
}
