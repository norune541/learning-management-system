import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { ParentController } from './parent.controller.js';
import { ParentDao } from './parent.dao.js';
import { GetChildProgressUseCase } from './use-cases/get-child-progress.js';
import { ListChildrenUseCase } from './use-cases/list-children.js';

@Module({
  imports: [AuthModule],
  controllers: [ParentController],
  providers: [ParentDao, ListChildrenUseCase, GetChildProgressUseCase],
})
export class ParentModule {}
