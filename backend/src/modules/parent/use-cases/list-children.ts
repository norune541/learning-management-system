import { Injectable } from '@nestjs/common';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.js';
import type { ParentChildDto } from '../dto/parent.dto.js';
import { ParentDao } from '../parent.dao.js';

@Injectable()
export class ListChildrenUseCase {
  constructor(private readonly parentDao: ParentDao) {}

  async execute(user: AuthenticatedUser): Promise<ParentChildDto[]> {
    const links = await this.parentDao.findChildrenForParent(user.userId);

    return links.map((link) => ({
      studentId: link.student.id,
      login: link.student.login,
      firstName: link.student.firstName,
      lastName: link.student.lastName,
      groups: link.student.enrollments.map((enrollment) => enrollment.group.name),
    }));
  }
}
